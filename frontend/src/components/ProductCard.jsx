import { ShoppingCart, Tag, ArrowRight } from 'lucide-react';

const ProductCard = ({ product, onPurchase }) => {
    return (
        <div className="product-card">
            <div className="img-container">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.title}
                    />
                ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', color: '#cbd5e1' }}>
                        <ShoppingCart size={40} strokeWidth={1.5} />
                    </div>
                )}

                {product.isSold && (
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(2px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ padding: '6px 12px', background: 'var(--primary)', color: 'white', fontSize: '0.7rem', fontWeight: 700, borderRadius: '4px' }}>
                            SOLD OUT
                        </span>
                    </div>
                )}
            </div>

            <div className="card-details">
                <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                        <h3 className="card-title">{product.title}</h3>
                        <span className="card-price">₹{product.price}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: 'var(--text-light)', fontWeight: 600, textTransform: 'uppercase' }}>
                        <Tag size={12} /> {Array.isArray(product.categories) ? product.categories[0] : product.category}
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.8rem 0', borderTop: '1px solid var(--border-light)', marginBottom: '1rem' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '4px', background: 'var(--bg-subtle)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, color: 'var(--primary)' }}>
                        {product.seller?.name?.charAt(0) || 'U'}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{product.seller?.name || 'User'}</span>
                </div>

                <button
                    onClick={() => onPurchase(product.id)}
                    disabled={product.isSold}
                    className="btn-primary-minimal"
                    style={{ width: '100%', gap: '8px' }}
                >
                    {product.isSold ? 'Unavailable' : 'Purchase Item'}
                    {!product.isSold && <ArrowRight size={16} />}
                </button>
            </div>
        </div>
    );
};

export default ProductCard;
