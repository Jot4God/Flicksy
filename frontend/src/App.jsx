import { BrowserRouter, Navigate, Routes, Route, useLocation } from 'react-router-dom';

import Home from './pages/Home/Home.jsx';
import Login from './pages/Login/Login.jsx';
import Profile from './pages/Profile/Profile.jsx';
import TitleDetails from './pages/TitleDetails/TitleDetails.jsx';

function SearchRedirect() {
    const { search, hash } = useLocation();
    return <Navigate to={{ pathname: '/', search, hash }} replace />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/title/:type/:id" element={<TitleDetails />} />
                <Route path="/search" element={<SearchRedirect />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
