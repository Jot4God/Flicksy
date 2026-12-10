import './Searchbar.css';
import { IconSearch } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

function Searchbar({ query = '', type = 'all' }) {
    const navigate = useNavigate();

    function handleSubmit(event) {
        event.preventDefault();
        const field = event.currentTarget.elements.namedItem('q');
        const title = field.value.trim();
        field.value = title;
        const params = new URLSearchParams();

        if (title) {
            params.set('q', title);
            if (type !== 'all') params.set('type', type);
        }

        navigate({ pathname: '/', search: params.toString() });
    }

    return (
        <form
            className="search-bar"
            onSubmit={handleSubmit}
            role="search"
        >
            <input
                key={query}
                type="search"
                name="q"
                aria-label="Movie or TV show title"
                placeholder="Search for a movie or TV show"
                defaultValue={query}
                maxLength={200}
            />
            <button type="submit" aria-label="Search">
                <IconSearch size={20} stroke={2} aria-hidden="true" />
            </button>
        </form>
    );
}

export default Searchbar;
