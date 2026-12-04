import { useEffect, useState } from "react";
import "../styles/ExpenseItemsPage.css";
import { useTheme } from "../context/ThemeContext";
import { FaPlus } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import SimpleBackdrop from "../components/SimpleBackdrop";

const API_URL = "https://dummyjson.com/products";
const ITEMS_PER_PAGE = 6;

const initialFormData = {
    amount: "",
    type: "",
    title: "",
    description: "",
    image: "",
};

const validateForm = ({ amount, type, title }) => {
    const errors = {};
    const numericAmount = Number(amount);

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
        errors.amount = "Enter an amount greater than zero.";
    }
    if (!type) {
        errors.type = "Select a type.";
    }
    if (!title.trim()) {
        errors.title = "Enter a title.";
    }

    return errors;
};

function ExpenseItemspage() {  
        const { theme } = useTheme();
        const [products, setProducts] = useState([]);
        const [loading, setLoading] = useState(true);
        const [currentPage, setCurrentPage] = useState(1);
        const [isAddFormOpen, setIsAddFormOpen] = useState(false);
        const [formData, setFormData] = useState(initialFormData);
        const [formErrors, setFormErrors] = useState({});

        const openAddForm = () => {
            setIsAddFormOpen(true);
        };

        const closeAddForm=() => {
            setIsAddFormOpen(false);
            setFormData(initialFormData);
            setFormErrors({});
        };

    const fetchProducts = async () => {
        setLoading(true);

        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Could not load expense items");
            }

            const data = await response.json();
            setProducts(data.products);
             }catch (fetchError) {
                console.log(fetchError.message);
             } finally {
                setTimeout(() => {
                setLoading(false);
                }, 1000);
               
             }
    };
            const handleChange = (event) => {
                const { name, value } = event.target;
                setFormData((currentData) => ({ ...currentData, [name]: value }));
                setFormErrors((currentErrors) => ({ ...currentErrors, [name]: ""}));
            };
            const handleImageChange = (event) => {
                const file = event.target.files[0];
                if(!file) {
                    return;
                }
                const reader = new FileReader();
                reader.onloadend = () => {
                    setFormData((currentData) => ({
                        ...currentData,
                        image: reader.result,
                    }));
                };
                reader.readAsDataURL(file);
            };

            const handleSubmit = async (event) => {
                event.preventDefault();
                const validationErrors=validateForm(formData);
                setFormErrors(validationErrors);

                if(Object.keys(validationErrors).length > 0) {
                    return;
                }
                setLoading(true);

                try {
                    const response = await fetch(`${API_URL}/add`, {
                        method: "POST",
                        headers: {
                            "content-type": "application/json",
                        },
                        body: JSON.stringify({
                            title: formData.title.trim(),
                            price: Number(formData.amount),
                            category: formData.type,
                            description: formData.description.trim(),
                        }),
                    });

                    if(!response.ok) {
                        throw new Error("Could not save expense item. please try again.");
                    }

                    const newProduct = await response.json();
                    setProducts((currentProducts) => [
                        { ...newProduct, image: newProduct.image || formData.image }, 
                        ...currentProducts,
                     ]);
                    setCurrentPage(1);
                    setFormData(initialFormData);
                    setFormErrors({});
                    setIsAddFormOpen(false);
                } catch (requestError) {
                    console.log(requestError);
                }
                finally {
                    setLoading(false);
                }

             };

        useEffect(() => {
            //eslint-disable-next-line react-hooks/set-state-in-effect
            fetchProducts();

        }, []);

        const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE);
        console.log(totalPages);

        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        console.log(startIndex);

        const visibleProducts = products.slice(
            startIndex,
            startIndex + ITEMS_PER_PAGE
        );

  return (
    <>
    <SimpleBackdrop open={loading} />
    <main className={`expense-items ${theme}`}>
        <header className="items-header">
            <div className="items-heading">
                <h1>Expense Items</h1>
            <span>Browse items and their prices from the API.</span>
            </div>
            <button
                className="add-items-button"
                aria-label="Add expense items"
                onClick={openAddForm}
            >
                <FaPlus aria-hidden="true" />
                <span>Add Item</span>
            </button>
        </header>

        {isAddFormOpen && (
        <div className="items-form-overlay">
            <section
            className="items-form-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="items-form-title"
            >
            <div className="items-form-heading">
                <div>
                    <span className="items-form-eyebrow">NEW ENTRY</span>
                    <h2 id="items-form-title">Add expense item</h2>
                    <p>Enter the  details for the items you want to track.</p>
                    </div>

                    <button
                    className="close-items-form"
                    aria-label="close form"
                    onClick={closeAddForm}
                    >
                        <FaXmark aria-hidden="true" />
                    </button>
                    </div>

                    <form className="items-form" onSubmit={handleSubmit}>
                        <label htmlFor="items-amount">Amount</label>
                        <div className="amount-input">
                            <span aria-hidden="true">$</span>
                            <input
                            id="items-amount"
                            name="amount"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            value={formData.amount}
                            onChange={handleChange}
                            aria-invalid={Boolean(formErrors.amount)}
                            aria-describedby={formErrors.amount ? "items-amount-error" : undefined}
                            />
                        </div>
                        {formErrors.amount && (
                            <span className="items-form-error" id="items-amount-error">
                                {formErrors.amount}
                            </span>
                        )}

                        <label htmlFor="items-type">Type</label>
                        <select id="items-type"
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                aria-invalid={Boolean(formErrors.type)}
                                aria-describedby={formErrors.type ?
                                    "items-type-error" : undefined}
                                >
                            <option value="" disabled>
                                Select a type
                            </option>
                            <option value="food">Food</option>
                            <option value="shopping">Shopping</option>
                            <option value="transportation">Transportation</option>
                            <option value="utilities">Utilities</option>
                            <option value="other">Other</option>
                        </select>
                        {formErrors.type && (
                            <span className="items-form-error"
                            id="items-type-error">
                                {formErrors.type}
                            </span>
                        )}

                        <label htmlFor="items-title">Title</label>
                        <input 
                        id="items-title"
                        name="title"
                        type="text"
                        placeholder="e.g. Weekly groceries"
                        value={formData.title}
                        onChange={handleChange}
                        aria-invalid={Boolean(formErrors.title)}
                        aria-describedby={formErrors.title ?  "items-title-error" : undefined}
                        />

                        {formErrors.title && (
                            <span className="items-form-error" id="items-title-error">
                                {formErrors.title}
                            </span>
                        )}

                        <label htmlFor="items-description">Description</label>
                        <textarea
                        id="items-description"
                        name="description"
                        rows="4"
                        placeholder="Add a few details about this expense..."
                        value={formData.description}
                        onChange={handleChange}
                        />

                        <label htmlFor="items-image">Image</label>
                        <input
                            id="items-image"
                            name="image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            />
                            {formData.image && (
                                <img
                                className="image-preview"
                                src={formData.image}
                                alt="Selected expense item"
                                />
                            )}

                        <div className="items-form-actions">
                            <button 
                            type="button"
                            className="cancel-items-button"
                            onClick={closeAddForm}
                            >
                                Cancel
                                </button>
                                <button  className="save-items-button">
                                    Save items
                                </button>
                            </div> 
                    </form>
            </section>
        </div>
        )}

        {loading && <p className="items-message">Loading items...</p>}

        {!loading && (
            <section className="items-grid">
                {visibleProducts.map((product) => (
                    <article className="items-card" key={product.id}>
                        {product.image && (
                            <img
                            className="items-card-image"
                            src={product.image}
                            alt={product.title}
                            />
                        )}
                        <div className="items-card-top">
                            <span>{product.category}</span>
                            <strong>${product.price}</strong>
                        </div>

                        <h2>{product.title}</h2>
                        <p>{product.description}</p>
                    </article>
                 ))}
            </section>

        )}

        {!loading && totalPages > 1 && (
            <div className="pagination">
                <button 
                type="button"
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage === 1 }
                >
                    Previous
                </button>
                <span>
                    Page {currentPage} of {totalPages}
                </span>

                <button 
                type="button"
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage === totalPages}
                >
                    Next
                </button>
            </div>
        )}
    </main>
    </>
    
  );
}

export default ExpenseItemspage
