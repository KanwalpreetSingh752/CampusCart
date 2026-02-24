import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['ALL', 'ELECTRONICS', 'BOOKS', 'FASHION', 'ACADEMICS', 'OTHER'];

const Products = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const query = new URLSearchParams(location.search);
    const searchQuery = query.get('search') || '';
    const categoryQuery = query.get('category') || 'ALL';

    useEffect(() => {
        setProducts([]);
        setPage(1);
        setHasMore(true);
        setLoading(true);
    }, [searchQuery, categoryQuery]);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const response = await api.get('/products', {
                    params: {
                        search: searchQuery,
                        category: categoryQuery,
                        page: page,
                        limit: 12
                    }
                });

                if (!response.data || !response.data.data) {
                    throw new Error("Invalid server response format");
                }

                const { data, totalPages } = response.data;
                setProducts(prev => page === 1 ? data : [...prev, ...data]);
                setHasMore(page < (totalPages || 0));
                setLoading(false);
            } catch (err) {
                setError('Collection temporarily unavailable.');
                setLoading(false);
            }
        };
        fetchProducts();
    }, [searchQuery, categoryQuery, page]);

    const handleCategoryChange = (cat) => {
        const newQuery = new URLSearchParams(location.search);
        if (cat === 'ALL') {
            newQuery.delete('category');
        } else {
            newQuery.set('category', cat);
        }
        navigate(`/products?${newQuery.toString()}`);
    };

    const handleLoadMore = () => {
        setPage(prev => prev + 1);
    };

    const handleOrder = async (productId) => {
        if (!user) {
            navigate('/login');
            return;
        }
        try {
            const idempotencyKey = crypto.randomUUID();
            await api.post('/orders', { productId }, {
                headers: { 'Idempotency-Key': idempotencyKey }
            });
            alert('Request sent successfully.');
        } catch (err) {
            alert(err.response?.data?.message || 'Error processing request.');
        }
    };

    if (loading && page === 1) return (
        <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
            <span className="spinner" style={{ borderTopColor: 'var(--primary)', width: '32px', height: '32px' }}></span>
        </div>
    );

    if (error) return (
        <div className="container-minimal" style={{ padding: '8rem 0', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Connection Issue</h2>
            <p style={{ color: '#ef4444', marginBottom: '2rem', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 2rem auto' }}>
                {error}
            </p>
            <button
                onClick={() => window.location.reload()}
                className="btn-secondary"
            >
                Retry Connection
            </button>
        </div>
    );

    return (
        <div className="container-minimal" style={{ padding: '3rem 0 6rem 0' }}>
            <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '2.5rem', fontWeight: 700 }}>
                    {searchQuery ? `Results for "${searchQuery}"` : 'Browse Catalog'}
                </h2>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            onClick={() => handleCategoryChange(cat)}
                            style={{
                                cursor: 'pointer',
                                border: '1px solid',
                                borderColor: categoryQuery === cat ? 'var(--primary)' : 'var(--border-light)',
                                background: categoryQuery === cat ? 'var(--primary)' : 'transparent',
                                color: categoryQuery === cat ? 'white' : 'var(--text-muted)',
                                padding: '0.5rem 1.25rem',
                                fontSize: '0.85rem',
                                fontWeight: 500,
                                borderRadius: '4px',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {cat.charAt(0) + cat.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>
            </div>

            {products.length === 0 && !loading ? (
                <div style={{ padding: '8rem 0', textAlign: 'center', border: '1px dashed var(--border-light)', borderRadius: '8px' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontWeight: 600 }}>No items found</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Try adjusting your filters or check back later.</p>
                </div>
            ) : (
                <>
                    <div className="grid-minimal">
                        {products.map(product => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onPurchase={handleOrder}
                            />
                        ))}
                    </div>

                    {hasMore && (
                        <div style={{ marginTop: '5rem', textAlign: 'center' }}>
                            <button
                                onClick={handleLoadMore}
                                className="btn-secondary"
                                disabled={loading}
                                style={{ minWidth: '180px' }}
                            >
                                {loading ? 'Loading...' : 'Load More Results'}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Products;
