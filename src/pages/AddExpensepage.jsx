import ExpenseForm from "../components/ExpenseForm";
import { useTheme } from "../context/ThemeContext";
import "../styles/AddExpensepage.css"

function AddExpensepage() {
    const { theme } = useTheme();
    return(
        <main className={`AddExpense-page ${theme}`}>
        
        <ExpenseForm/>
        </main>

    )
}

export default AddExpensepage