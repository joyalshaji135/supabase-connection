import React, { useState, useEffect } from 'react'
import supabase from './supabase/supabaseConnection';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  status: 'active' | 'inactive';
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [currentProduct, setCurrentProduct] = useState<Product>({
    id: 0,
    name: '',
    description: '',
    price: 0,
    status: 'active'
  });

  // Fetch products from Supabase on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  // Read Products from Supabase
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;
      
      if (data) {
        setProducts(data);
      }
    } catch (error: any) {
      console.error('Error fetching products:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Create Product in Supabase
  const addProduct = async (product: Omit<Product, 'id'>) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select();

      if (error) throw error;
      
      if (data) {
        setProducts([data[0], ...products]);
        setSuccess('Product added successfully!');
        setTimeout(() => setSuccess(null), 3000);
      }
      
      return true;
    } catch (error: any) {
      console.error('Error adding product:', error);
      setError(error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Update Product in Supabase
  const updateProduct = async (id: number, updatedProduct: Omit<Product, 'id'>) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('products')
        .update(updatedProduct)
        .eq('id', id)
        .select();

      if (error) throw error;
      
      if (data) {
        setProducts(products.map(product => 
          product.id === id ? data[0] : product
        ));
        setSuccess('Product updated successfully!');
        setTimeout(() => setSuccess(null), 3000);
      }
      
      return true;
    } catch (error: any) {
      console.error('Error updating product:', error);
      setError(error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Delete Product from Supabase
  const deleteProduct = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setProducts(products.filter(product => product.id !== id));
      setSuccess('Product deleted successfully!');
      setTimeout(() => setSuccess(null), 3000);
      return true;
    } catch (error: any) {
      console.error('Error deleting product:', error);
      setError(error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let success = false;
    if (isEditing) {
      success = await updateProduct(currentProduct.id, {
        name: currentProduct.name,
        description: currentProduct.description,
        price: currentProduct.price,
        status: currentProduct.status
      });
      if (success) {
        setIsEditing(false);
      }
    } else {
      success = await addProduct({
        name: currentProduct.name,
        description: currentProduct.description,
        price: currentProduct.price,
        status: currentProduct.status
      });
    }
    
    if (success) {
      resetForm();
    }
  };

  // Handle edit button click
  const handleEdit = (product: Product) => {
    setIsEditing(true);
    setCurrentProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle delete button click with confirmation
  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await deleteProduct(id);
    }
  };

  // Reset form
  const resetForm = () => {
    setCurrentProduct({
      id: 0,
      name: '',
      description: '',
      price: 0,
      status: 'active'
    });
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCurrentProduct({
      ...currentProduct,
      [name]: name === 'price' ? parseFloat(value) || 0 : value
    });
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <h1 className="fade-in">
            <span className="gradient-text">Product Management</span>
            <span className="header-icon">📦</span>
          </h1>
          <p className="subtitle fade-in-delay">Manage your products efficiently</p>
        </div>
      </div>
      
      {/* Success Message */}
      {success && (
        <div className="success-message slide-in">
          <span>✅</span>
          <span>{success}</span>
          <button onClick={() => setSuccess(null)} className="close-success">&times;</button>
        </div>
      )}
      
      {/* Error Message */}
      {error && (
        <div className="error-message slide-in">
          <span>❌</span>
          <span>{error}</span>
          <button onClick={() => setError(null)} className="close-error">&times;</button>
        </div>
      )}
      
      {/* Loading Indicator */}
      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <p>Processing...</p>
        </div>
      )}
      
      {/* Product Form */}
      <div className="form-container slide-up">
        <div className="form-header">
          <h2>{isEditing ? '✏️ Edit Product' : '➕ Add New Product'}</h2>
          {isEditing && (
            <button onClick={resetForm} className="reset-btn" title="Reset form">
              🔄
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              name="name"
              value={currentProduct.name}
              onChange={handleInputChange}
              required
              placeholder="Enter product name"
              disabled={loading}
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label>Product Description</label>
            <textarea
              name="description"
              value={currentProduct.description}
              onChange={handleInputChange}
              required
              placeholder="Enter product description"
              rows={3}
              disabled={loading}
              className="input-field"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Product Price</label>
              <div className="price-input-wrapper">
                <span className="currency-symbol">$</span>
                <input
                  type="number"
                  name="price"
                  value={currentProduct.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  disabled={loading}
                  className="input-field with-symbol"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Product Status</label>
              <select
                name="status"
                value={currentProduct.status}
                onChange={handleInputChange}
                disabled={loading}
                className="input-field"
              >
                <option value="active">🟢 Active</option>
                <option value="inactive">🔴 Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-buttons">
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? (
                <span className="btn-loading">⏳ Processing...</span>
              ) : (
                <span>{isEditing ? '✏️ Update Product' : '➕ Add Product'}</span>
              )}
            </button>
            {isEditing && (
              <button type="button" onClick={resetForm} className="btn-cancel" disabled={loading}>
                ❌ Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Products List */}
      <div className="products-container">
        <div className="products-header">
          <h2>📋 Product List</h2>
          <button onClick={fetchProducts} className="btn-refresh" disabled={loading}>
            🔄 Refresh
          </button>
        </div>
        
        {products.length === 0 && !loading ? (
          <div className="empty-state fade-in">
            <div className="empty-state-icon">📭</div>
            <h3>No products available</h3>
            <p>Click the "Add New Product" button to create your first product!</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="products-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => (
                  <tr key={product.id} className="fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
                    <td data-label="ID">#{product.id}</td>
                    <td data-label="Name" className="product-name">{product.name}</td>
                    <td data-label="Description" className="product-description">{product.description}</td>
                    <td data-label="Price" className="product-price">${product.price.toFixed(2)}</td>
                    <td data-label="Status">
                      <span className={`status-badge status-${product.status}`}>
                        {product.status === 'active' ? '🟢 Active' : '🔴 Inactive'}
                      </span>
                    </td>
                    <td data-label="Actions" className="action-buttons">
                      <button onClick={() => handleEdit(product)} className="btn-edit" disabled={loading} title="Edit product">
                        ✏️
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="btn-delete" disabled={loading} title="Delete product">
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
        }

        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 20px;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          position: relative;
        }

        /* Header Styles */
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding: 40px 20px;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .header-content h1 {
          font-size: 3rem;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .gradient-text {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
        }

        .header-icon {
          font-size: 3rem;
          animation: bounce 2s infinite;
        }

        .subtitle {
          color: #666;
          font-size: 1.1rem;
        }

        /* Animations */
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideIn {
          from {
            transform: translateX(-100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            transform: translateY(50px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .fade-in {
          animation: fadeIn 0.6s ease-out;
        }

        .fade-in-delay {
          animation: fadeIn 0.6s ease-out 0.3s both;
        }

        .slide-in {
          animation: slideIn 0.5s ease-out;
        }

        .slide-up {
          animation: slideUp 0.6s ease-out;
        }

        /* Message Styles */
        .success-message,
        .error-message {
          padding: 15px 20px;
          border-radius: 10px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          animation: slideIn 0.5s ease-out;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }

        .success-message {
          background: linear-gradient(135deg, #4caf50, #45a049);
          color: white;
        }

        .error-message {
          background: linear-gradient(135deg, #f44336, #da190b);
          color: white;
        }

        .close-success,
        .close-error {
          background: none;
          border: none;
          color: white;
          font-size: 20px;
          cursor: pointer;
          margin-left: auto;
          padding: 0 5px;
          transition: transform 0.3s;
        }

        .close-success:hover,
        .close-error:hover {
          transform: scale(1.2);
        }

        /* Loading Overlay */
        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(5px);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease-out;
        }

        .spinner {
          width: 60px;
          height: 60px;
          border: 5px solid rgba(255,255,255,0.3);
          border-top: 5px solid #667eea;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .loading-overlay p {
          color: white;
          margin-top: 20px;
          font-size: 1.1rem;
        }

        /* Form Container */
        .form-container {
          background: white;
          padding: 30px;
          border-radius: 20px;
          margin-bottom: 30px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
          transition: transform 0.3s, box-shadow 0.3s;
        }

        .form-container:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 50px rgba(0,0,0,0.15);
        }

        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
          padding-bottom: 15px;
          border-bottom: 2px solid #f0f0f0;
        }

        .form-header h2 {
          color: #333;
          font-size: 1.8rem;
        }

        .reset-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          padding: 5px 10px;
          border-radius: 10px;
          transition: all 0.3s;
        }

        .reset-btn:hover {
          background: #f0f0f0;
          transform: rotate(180deg);
        }

        /* Form Groups */
        .form-group {
          margin-bottom: 20px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #555;
          font-size: 0.95rem;
        }

        .input-field {
          width: 100%;
          padding: 12px;
          border: 2px solid #e0e0e0;
          border-radius: 10px;
          font-size: 1rem;
          transition: all 0.3s;
          font-family: inherit;
        }

        .input-field:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          transform: scale(1.02);
        }

        .price-input-wrapper {
          position: relative;
        }

        .currency-symbol {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 1.1rem;
          font-weight: bold;
          color: #667eea;
        }

        .input-field.with-symbol {
          padding-left: 30px;
        }

        /* Form Buttons */
        .form-buttons {
          display: flex;
          gap: 15px;
          margin-top: 25px;
        }

        .btn-submit,
        .btn-cancel,
        .btn-refresh {
          padding: 12px 24px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 600;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .btn-submit {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          flex: 1;
        }

        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }

        .btn-cancel {
          background: #6c757d;
          color: white;
        }

        .btn-cancel:hover:not(:disabled) {
          background: #5a6268;
          transform: translateY(-2px);
        }

        .btn-refresh {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 10px 20px;
        }

        .btn-refresh:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }

        .btn-loading {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        /* Products Container */
        .products-container {
          background: white;
          padding: 30px;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
        }

        .products-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
          flex-wrap: wrap;
          gap: 15px;
        }

        .products-header h2 {
          color: #333;
          font-size: 1.8rem;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 60px 20px;
        }

        .empty-state-icon {
          font-size: 5rem;
          margin-bottom: 20px;
          animation: bounce 2s infinite;
        }

        .empty-state h3 {
          color: #333;
          margin-bottom: 10px;
        }

        .empty-state p {
          color: #666;
        }

        /* Table Styles */
        .table-responsive {
          overflow-x: auto;
          border-radius: 15px;
        }

        .products-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
        }

        .products-table thead th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 15px;
          text-align: left;
          font-weight: 600;
          position: sticky;
          top: 0;
        }

        .products-table thead th:first-child {
          border-top-left-radius: 15px;
        }

        .products-table thead th:last-child {
          border-top-right-radius: 15px;
        }

        .products-table tbody tr {
          transition: all 0.3s;
          border-bottom: 1px solid #f0f0f0;
        }

        .products-table tbody tr:hover {
          background: #f8f9fa;
          transform: scale(1.01);
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .products-table td {
          padding: 15px;
          vertical-align: middle;
        }

        .product-name {
          font-weight: 600;
          color: #333;
        }

        .product-description {
          color: #666;
          max-width: 300px;
        }

        .product-price {
          font-weight: bold;
          color: #28a745;
        }

        /* Status Badge */
        .status-badge {
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .status-active {
          background: #d4edda;
          color: #155724;
        }

        .status-inactive {
          background: #f8d7da;
          color: #721c24;
        }

        /* Action Buttons */
        .action-buttons {
          display: flex;
          gap: 10px;
        }

        .btn-edit,
        .btn-delete {
          padding: 8px 12px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 1.1rem;
          transition: all 0.3s;
        }

        .btn-edit {
          background: #ffc107;
          color: #333;
        }

        .btn-edit:hover:not(:disabled) {
          background: #ffb300;
          transform: translateY(-2px);
          box-shadow: 0 3px 8px rgba(255, 193, 7, 0.3);
        }

        .btn-delete {
          background: #dc3545;
          color: white;
        }

        .btn-delete:hover:not(:disabled) {
          background: #c82333;
          transform: translateY(-2px);
          box-shadow: 0 3px 8px rgba(220, 53, 69, 0.3);
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .container {
            padding: 15px;
          }

          .header-content h1 {
            font-size: 2rem;
          }

          .form-row {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .form-buttons {
            flex-direction: column;
          }

          .products-table thead {
            display: none;
          }

          .products-table,
          .products-table tbody,
          .products-table tr,
          .products-table td {
            display: block;
            width: 100%;
          }

          .products-table tr {
            margin-bottom: 15px;
            border: 1px solid #e0e0e0;
            border-radius: 10px;
            overflow: hidden;
          }

          .products-table td {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            border-bottom: 1px solid #f0f0f0;
          }

          .products-table td:before {
            content: attr(data-label);
            font-weight: bold;
            width: 40%;
            color: #667eea;
          }

          .products-table td:last-child {
            border-bottom: none;
          }

          .action-buttons {
            justify-content: flex-end;
            width: 100%;
          }

          .products-header {
            flex-direction: column;
            align-items: stretch;
          }

          .btn-refresh {
            width: 100%;
            justify-content: center;
          }
        }

        @media (max-width: 480px) {
          .header-content h1 {
            font-size: 1.5rem;
          }

          .header-icon {
            font-size: 2rem;
          }

          .form-container,
          .products-container {
            padding: 20px;
          }

          .products-table td {
            flex-direction: column;
            align-items: flex-start;
            gap: 5px;
          }

          .products-table td:before {
            width: 100%;
            margin-bottom: 5px;
          }

          .action-buttons {
            justify-content: flex-start;
          }
        }

        /* Scrollbar Styling */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }

        ::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }

        ::-webkit-scrollbar-thumb {
          background: #667eea;
          border-radius: 10px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #764ba2;
        }
      `}</style>
    </div>
  )
}