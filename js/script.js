// Get the display div element by its ID from the DOM
const display = document.getElementById('display'); // Get display div from DOM
// Get all the button elements from the DOM
const buttons = document.querySelectorAll('button'); // Get all button elements from DOM

// Initialize the state variables for the calculator
let displayValue = '0'; // Current value string shown on the display screen
let firstOperand = null; // Stores the first number for the operation
let operator = null; // Stores the active mathematical operator
let waitingForSecondOperand = false; // Flag indicating if next digit starts a new number

// Loop through each button in the application
buttons.forEach(button => { // Loop through each button element in the list
    // Listen for the click event on each button
    button.addEventListener('click', () => { // Add a click event listener to the button
        // Get the cleaned-up text content of the button clicked
        const value = button.textContent.trim(); // Retrieve the button's text content and trim whitespace
        // Check which action to perform based on the button clicked
        if (value === 'AC') { // If the button text is 'AC' (All Clear)
            resetCalculator(); // Call the function to reset the calculator state
        } else if (value === '+/-') { // If the button text is '+/-' (Toggle positive/negative)
            changeSign(); // Call the function to change the number's sign
        } else if (value === '%') { // If the button text is '%' (Percentage)
            percentage(); // Call the function to calculate percentage
        } else if (value === '.') { // If the button text is a decimal point
            inputDecimal(); // Call the function to handle inputting a decimal
        } else if (value === '=') { // If the button text is the equals sign
            handleEquals(); // Call the function to perform the calculation
        } else if (['/', 'x', '+', '-'].includes(value)) { // If the button text is an operator
            handleOperator(value); // Call the operator handling function with the operator value
        } else { // For any other buttons, which are numerical digits
            inputDigit(value); // Call the function to input a digit with the button value
        } // End of conditional checking
        // Sync the display screen representation to the state variables
        updateDisplay(); // Always update the calculator screen after any button click
    }); // End of event listener callback
}); // End of buttons loop

// Function to update the screen text with displayValue
function updateDisplay() { // Define function to sync JS state to the HTML UI display
    display.textContent = displayValue; // Set the text content of display div to displayValue
} // End of updateDisplay function

// Function to reset all state variables
function resetCalculator() { // Define function to reset calculator to default state
    displayValue = '0'; // Set the display value string back to '0'
    firstOperand = null; // Clear the stored first operand to null
    operator = null; // Clear the stored operator to null
    waitingForSecondOperand = false; // Reset the waiting for second operand flag to false
} // End of resetCalculator function

// Function to handle numeric digits input
function inputDigit(digit) { // Define function to handle when a digit is pressed
    if (waitingForSecondOperand === true) { // Check if we are waiting for a second operand input
        displayValue = digit; // Overwrite current display value with the new digit
        waitingForSecondOperand = false; // Reset the flag since digit has been successfully entered
    } else { // If we are not waiting for a new second operand
        displayValue = displayValue === '0' ? digit : displayValue + digit; // Replace '0' or append digit
    } // End of conditional check for waitingForSecondOperand
} // End of inputDigit function

// Function to handle decimal point input
function inputDecimal() { // Define function to handle when decimal point button is pressed
    if (waitingForSecondOperand === true) { // Check if we are waiting for a second operand input
        displayValue = '0.'; // Reset the display value to start with '0.'
        waitingForSecondOperand = false; // Reset the waiting for second operand flag to false
        return; // Exit the function early as decimal point is set
    } // End of conditional check for waitingForSecondOperand
    if (!displayValue.includes('.')) { // Check if displayValue does not already contain a decimal
        displayValue += '.'; // Append the decimal point to displayValue
    } // End of conditional check for existing decimal point
} // End of inputDecimal function

// Function to toggle sign of the number
function changeSign() { // Define function to toggle positive/negative sign of the number
    displayValue = (parseFloat(displayValue) * -1).toString(); // Parse value, multiply by -1, and convert back to string
} // End of changeSign function

// Function to perform percentage operation
function percentage() { // Define function to convert the display number to a percentage
    displayValue = (parseFloat(displayValue) / 100).toString(); // Parse value, divide by 100, and convert back to string
} // End of percentage function

// Function to handle operators (+, -, x, /)
function handleOperator(nextOperator) { // Define function to handle operator buttons (+, -, x, /)
    const inputValue = parseFloat(displayValue); // Parse the current display value to a float number
    if (operator && waitingForSecondOperand) { // If an operator exists and we are waiting for second operand
        operator = nextOperator; // Simply update the operator to the newly pressed one
        return; // Exit the function early as operator is updated
    } // End of operator and waiting check
    if (firstOperand === null && !isNaN(inputValue)) { // If first operand is null and input is a valid number
        firstOperand = inputValue; // Store current input value as the first operand
    } else if (operator) { // Else if an operator has already been chosen
        const result = calculate(firstOperand, inputValue, operator); // Calculate result using helper function
        displayValue = String(result); // Convert the result of calculation to string and update displayValue
        firstOperand = result; // Store the calculated result as the new first operand for chaining
    } // End of firstOperand check
    waitingForSecondOperand = true; // Set flag to true so next digit overwrites the current display
    operator = nextOperator; // Store the newly chosen operator for the next calculation
} // End of handleOperator function

// Function to do the math operations and return calculation
function calculate(first, second, op) { // Define calculation function taking operands and operator
    if (op === '+') { // If the operator is addition
        return roundResult(first + second); // Return rounded sum of first and second operands
    } else if (op === '-') { // If the operator is subtraction
        return roundedDiff(first, second); // Return rounded subtraction of second from first operand
    } else if (op === 'x') { // If the operator is multiplication (represented as 'x')
        return roundResult(first * second); // Return rounded multiplication of first and second operands
    } else if (op === '/') { // If the operator is division
        if (second === 0) { // If the divisor is equal to zero
            return 'Error'; // Return 'Error' to prevent division by zero
        } // End of division by zero check
        return roundResult(first / second); // Return rounded division of first by second operand
    } // End of operator conditional check
    return second; // Fallback to return the second operand if no operator matched
} // End of calculate function

// Function to round float values to avoid floating precision bugs
function roundResult(num) { // Define helper function to round float results to 10 decimals
    if (typeof num !== 'number') return num; // If input is not a number, return it as is
    return Math.round(num * 1e10) / 1e10; // Multiply by 10^10, round to integer, divide by 10^10 to get 10 decimals
} // End of roundResult function

// Function to calculate and round subtraction specifically
function roundedDiff(first, second) { // Define helper function to perform subtraction and round result
    return roundResult(first - second); // Subtract second from first and round the result to prevent float bugs
} // End of roundedDiff function

// Function to evaluate operation when equals (=) is pressed
function handleEquals() { // Define function to evaluate current expression when '=' is clicked
    if (operator === null) { // If there is no operator stored
        return; // Do nothing and return early
    } // End of null operator check
    const inputValue = parseFloat(displayValue); // Parse current display value to a float number
    const result = calculate(firstOperand, inputValue, operator); // Perform calculation using operands and operator
    displayValue = String(result); // Update displayValue with calculation result converted to string
    firstOperand = null; // Reset firstOperand to null since calculation is complete
    operator = null; // Reset operator to null since calculation is complete
    waitingForSecondOperand = true; // Set waitingForSecondOperand to true so next digit clears the result
} // End of handleEquals function
