import { useEffect, useState } from "react";
import "../styles/ExpenseItemsPage.css";
import { useTheme } from "../context/ThemeContext";
import { FaPlus } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";

const API_URL = "https://dummyjson.com/products";
const ITEMS_PER_PAGE = 6;

function ExpenseItemspage() {  
        const { theme } = useTheme();
        const [products, setProducts] = useState([]);
        const [loading, setLoading] = useState(true);
        const [currentPage, setCurrentPage] = useState(1);

    const fetchProducts = async () => {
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
    <main className={`expense-items ${theme}`}>
        <header className="items-header">
            <div className="items-heading">
                <h1>Expense Items</h1>
            <span>Browse items and their prices from the API.</span>
            </div>
            <button
                className="add-items-button"
                aria-label="Add expense items"
            >
                <FaPlus aria-hidden="true" />
                <span>Add Item</span>
            </button>
        </header>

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
                    >
                        <FaXmark aria-hidden="true" />
                    </button>
                    </div>

                    <form
                    className="items-form"
                    >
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
                            />
                        </div>

                        <label htmlFor="items-type">Type</label>
                        <select id="items-type" name="type" defultValue="">
                            <option value="" diabled>
                                Select a type
                            </option>
                            <option value="food">Food</option>
                            <option value="shopping">Shopping</option>
                            <option value="transportation">Transportation</option>
                            <option value="utilities">Utilities</option>
                            <option value="other">Other</option>
                        </select>

                        <label htmlFor="items-title">Title</label>
                        <input 
                        id="items-title"
                        name="title"
                        type="text"
                        placeholder="e.g. Weekly groceries"
                        />

                        <label htmlFor="items-decription">Description</label>
                        <textarea
                        id="items-description"
                        name="description"
                        rows="4"
                        placeholder="Add a few details about this expense..."
                        />

                        <div className="items-form-actions">
                            <button 
                            type="button"
                            className="cancel-items-button"
                            >
                                Cancel
                                </button>
                                <button type="button" className="save-items-button">
                                    Save items
                                </button>
                            </div> 
                    </form>
            </section>
        </div>

        {loading && <p className="items-message">Loading items...</p>}

        {!loading && (
            <section className="items-grid">
                {visibleProducts.map((product) => (
                    <article className="items-card" key={product.id}>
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
    
  );
}

export default ExpenseItemspage
