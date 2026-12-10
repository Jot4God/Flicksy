import { DataExchangeClient, SendApiAssetCommand } from "@aws-sdk/client-dataexchange";

type Connection<T> = {
  edges?: Array<{ node?: T | null } | null>;
};

type Credit = {
  name?: { nameText?: { text?: string } };
};

type ImdbTitle = {
  ratingsSummary?: { aggregateRating?: number; voteCount?: number };
  titleGenres?: { genres?: Array<{ genre?: { text?: string } }> };
  plots?: Connection<{ plotText?: { plainText?: string } }>;
  certificate?: { rating?: string };
  cast?: Connection<Credit>;
  directors?: Connection<Credit>;
  writers?: Connection<Credit>;
};

const client = new DataExchangeClient({ region: "us-east-1", maxAttempts: 1 });

function names(connection?: Connection<Credit>) {
  return [...new Set(connection?.edges?.flatMap((edge) => {
    const name = edge?.node?.name?.nameText?.text;
    return name ? [name] : [];
  }))];
}

export async function getImdbTitle(id?: string | null) {
  const {
    IMDB_ASSET_ID: AssetId,
    IMDB_DATA_SET_ID: DataSetId,
    IMDB_REVISION_ID: RevisionId,
    IMDB_API_KEY: apiKey,
  } = process.env;

  if (!id || !/^tt\d+$/.test(id) || !AssetId || !DataSetId || !RevisionId || !apiKey) {
    return null;
  }

  const query = `{
    title(id: "${id}") {
      ratingsSummary { aggregateRating voteCount }
      titleGenres { genres { genre { text } } }
      plots(first: 1) { edges { node { plotText { plainText } } } }
      certificate { rating }
      cast: credits(first: 30, filter: { categories: ["actor", "actress"] }) {
        edges { node { name { nameText { text } } } }
      }
      directors: credits(first: 10, filter: { categories: ["director"] }) {
        edges { node { name { nameText { text } } } }
      }
      writers: credits(first: 10, filter: { categories: ["writer"] }) {
        edges { node { name { nameText { text } } } }
      }
    }
  }`;

  const { Body } = await client.send(new SendApiAssetCommand({
    AssetId,
    DataSetId,
    RevisionId,
    Method: "POST",
    Path: "/v1",
    RequestHeaders: { "x-api-key": apiKey, "Content-Type": "application/json" },
    Body: JSON.stringify({ query }),
  }), { abortSignal: AbortSignal.timeout(4500) });

  const result: { data?: { title?: ImdbTitle }; errors?: unknown[] } = JSON.parse(Body || "{}");
  const title = result.data?.title;
  if (!title && result.errors?.length) throw new Error("IMDb title query failed.");
  if (!title) return null;

  return {
    rating: title.ratingsSummary?.aggregateRating,
    votes: title.ratingsSummary?.voteCount,
    genres: title.titleGenres?.genres?.flatMap(({ genre }) => genre?.text ? [genre.text] : []),
    overview: title.plots?.edges?.[0]?.node?.plotText?.plainText,
    certificate: title.certificate?.rating,
    cast: names(title.cast),
    directors: names(title.directors),
    writers: names(title.writers),
  };
}
