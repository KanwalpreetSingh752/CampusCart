import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AddProduct = () => {
    const [formData, setFormData] = useState({
        title: '',
        price: '',
        categories: []
    });
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const CATEGORIES = ['ELECTRONICS', 'BOOKS', 'FASHION', 'ACADEMICS', 'OTHER'];

    const toggleCategory = (cat) => {
        setFormData(prev => {
            const categories = prev.categories.includes(cat)
                ? prev.categories.filter(c => c !== cat)
                : [...prev.categories, cat];
            return { ...prev, categories };
        });
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.categories.length === 0) {
            alert('Please select at least one category');
            return;
        }
        setLoading(true);
        const data = new FormData();
        data.append('title', formData.title);
        data.append('price', formData.price);
        formData.categories.forEach(cat => data.append('categories', cat));
        if (image) data.append('image', image);

        try {
            const idempotencyKey = crypto.randomUUID();
            await api.post('/products', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Idempotency-Key': idempotencyKey
                },
            });
            alert('Product submitted successfully!');
            navigate('/products');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to add product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-minimal" style={{ padding: '5rem 0', maxWidth: '500px' }}>
            <div style={{ marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 700 }}>List an Item</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Provide details about your item to list it on the catalog.</p>
            </div>

            <form onSubmit={handleSubmit} className="card-minimal" style={{ padding: '2rem', boxShadow: 'none' }}>
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600 }}>Product Title</label>
                    <input
                        type="text"
                        name="title"
                        className="input-minimal"
                        placeholder="e.g. Reference Textbook"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600 }}>Price (₹)</label>
                    <input
                        type="number"
                        name="price"
                        className="input-minimal"
                        placeholder="0.00"
                        min="0"
                        step="1"
                        value={formData.price}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div style={{ marginBottom: '2rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.85rem', fontWeight: 600 }}>Categories</label>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => toggleCategory(cat)}
                                style={{
                                    cursor: 'pointer',
                                    border: '1px solid',
                                    borderColor: formData.categories.includes(cat) ? 'var(--primary)' : 'var(--border-light)',
                                    background: formData.categories.includes(cat) ? 'var(--primary)' : 'transparent',
                                    color: formData.categories.includes(cat) ? 'white' : 'var(--text-muted)',
                                    padding: '0.4rem 1rem',
                                    fontSize: '0.75rem',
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

                <div style={{ marginBottom: '2.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600 }}>Product Image</label>
                    <div
                        style={{
                            border: '1px dashed var(--border-light)',
                            borderRadius: '8px',
                            padding: '2rem',
                            textAlign: 'center',
                            cursor: 'pointer',
                            background: 'var(--bg-subtle)'
                        }}
                        onClick={() => document.getElementById('imageUpload').click()}
                    >
                        {preview ? (
                            <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '4px' }} />
                        ) : (
                            <p style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>Click to upload image</p>
                        )}
                        <input
                            id="imageUpload"
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={handleImageChange}
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    className="btn-primary-minimal"
                    style={{ width: '100%', padding: '0.8rem' }}
                    disabled={loading}
                >
                    {loading ? 'Processing...' : 'Submit Listing'}
                </button>
            </form>
        </div>
    );
};

export default AddProduct;
