document.addEventListener('DOMContentLoaded', () => {
    // Screen displays
    const displayElement = document.getElementById('calc-display');
    const historyElement = document.getElementById('calc-history');

    // Calculator state
    let currentValue = '0';
    let expression = '';
    let hasEvaluated = false;

    // Map operator characters to standard symbols for calculation
    const opSymbols = {
        '+': '+',
        '-': '-',
        '*': '*',
        '/': '/'
    };

    // Helper to format output display and auto-scale text size
    function updateDisplay() {
        displayElement.textContent = currentValue;
        historyElement.textContent = expression;

        // Auto-scale font size based on text length to prevent overflow
        const len = currentValue.length;
        if (len > 15) {
            displayElement.style.fontSize = '1.15rem';
        } else if (len > 12) {
            displayElement.style.fontSize = '1.45rem';
        } else if (len > 8) {
            displayElement.style.fontSize = '1.85rem';
        } else {
            displayElement.style.fontSize = '2.3rem';
        }
    }

    // Helper to format and correct floating point calculations
    function formatMathResult(num) {
        if (isNaN(num) || !isFinite(num)) {
            return 'Error';
        }

        // Limit very small or extremely large values to scientific notation safely
        const absNum = Math.abs(num);
        if (absNum > 0 && (absNum < 1e-12 || absNum >= 1e15)) {
            return num.toExponential(8).replace(/\+/, '');
        }

        // Round to 10 decimal digits to eliminate floating point artifacts
        const rounded = Math.round(num * 1e10) / 1e10;
        
        // If the rounding difference is negligible, return the rounded value
        if (Math.abs(num - rounded) < 1e-12) {
            return rounded.toString();
        }
        
        return num.toString();
    }

    // Input numbers or decimal point
    function inputDigit(digit) {
        // Clear errors automatically on any input
        if (currentValue === 'Error' || hasEvaluated) {
            if (digit === '.') {
                currentValue = '0.';
            } else {
                currentValue = digit;
            }
            expression = '';
            hasEvaluated = false;
            updateDisplay();
            return;
        }

        // Prevent digit overload to keep layout precise and accurate (max 15 input characters)
        const cleanVal = currentValue.replace(/[\-.]/g, '');
        if (cleanVal.length >= 15 && digit !== '.') return;

        if (digit === '.') {
            // Prevent multiple decimals in the same number block
            if (currentValue.includes('.')) return;
            currentValue += '.';
        } else {
            // Replace starting 0 unless followed by a decimal
            if (currentValue === '0') {
                currentValue = digit;
            } else {
                currentValue += digit;
            }
        }
        updateDisplay();
    }

    // Input standard math operators (+, -, *, /)
    function inputOperator(op) {
        const symbol = opSymbols[op];
        if (!symbol) return;

        if (currentValue === 'Error') {
            clearAll();
            return;
        }

        if (hasEvaluated) {
            expression = currentValue + ' ' + symbol + ' ';
            currentValue = '0';
            hasEvaluated = false;
            updateDisplay();
            return;
        }

        // Swap operators if operator is pressed consecutively without entering numbers
        if (expression !== '' && currentValue === '0') {
            const trimmed = expression.trim();
            const lastChar = trimmed.charAt(trimmed.length - 1);
            if (['+', '-', '*', '/'].includes(lastChar)) {
                expression = trimmed.slice(0, -1) + symbol + ' ';
                updateDisplay();
                return;
            }
        }

        expression += currentValue + ' ' + symbol + ' ';
        currentValue = '0';
        updateDisplay();
    }

    // Evaluate math expression
    function evaluate() {
        if (expression === '' || currentValue === 'Error') return;

        const fullExpression = expression + currentValue;
        
        // Sanitize mathematical expression to allow only numbers, spaces, and operators (+, -, *, /, .)
        const sanitizedExpression = fullExpression.replace(/[^0-9\s+\-*/.]/g, '');
        
        try {
            // Safe evaluation using Function
            const rawResult = new Function(`return (${sanitizedExpression})`)();
            currentValue = formatMathResult(rawResult);
            expression = fullExpression + ' =';
            hasEvaluated = true;
        } catch (error) {
            currentValue = 'Error';
            expression = '';
            hasEvaluated = false;
        }
        updateDisplay();
    }

    // Delete last character
    function deleteLast() {
        if (currentValue === 'Error' || hasEvaluated) {
            clearAll();
            return;
        }

        if (currentValue.length > 1) {
            currentValue = currentValue.slice(0, -1);
            if (currentValue === '-') currentValue = '0'; // Clean negative leftover
        } else {
            currentValue = '0';
        }
        updateDisplay();
    }

    // Reset everything
    function clearAll() {
        currentValue = '0';
        expression = '';
        hasEvaluated = false;
        updateDisplay();
    }

    // Handle all calculator grid clicks
    document.querySelector('.calculator-grid').addEventListener('click', (e) => {
        const button = e.target.closest('.btn');
        if (!button) return;

        const val = button.getAttribute('data-val');
        triggerButtonAction(val);
    });

    // Execute actions based on input keys
    function triggerButtonAction(val) {
        if (val >= '0' && val <= '9' || val === '.') {
            inputDigit(val);
        } else if (['+', '-', '*', '/'].includes(val)) {
            inputOperator(val);
        } else if (val === '=') {
            evaluate();
        } else if (val === 'del') {
            deleteLast();
        } else if (val === 'c') {
            clearAll();
        }
    }

    // Keyboard Shortcuts Support
    document.addEventListener('keydown', (e) => {
        let key = e.key;

        // Map keyboard keys to calculator data attributes
        let btnId = '';
        if (key >= '0' && key <= '9') {
            btnId = `btn-${key}`;
            inputDigit(key);
        } else if (key === '.') {
            btnId = 'btn-dot';
            inputDigit(key);
        } else if (key === '+') {
            btnId = 'btn-plus';
            inputOperator('+');
        } else if (key === '-') {
            btnId = 'btn-minus';
            inputOperator('-');
        } else if (key === '*') {
            btnId = 'btn-multiply';
            inputOperator('*');
        } else if (key === '/') {
            btnId = 'btn-divide';
            inputOperator('/');
        } else if (key === 'Enter' || key === '=') {
            e.preventDefault(); // Prevent triggering active buttons
            btnId = 'btn-equals';
            evaluate();
        } else if (key === 'Backspace') {
            btnId = 'btn-del';
            deleteLast();
        } else if (key === 'Escape' || key.toLowerCase() === 'c') {
            btnId = 'btn-clear';
            clearAll();
        }

        // Add visual animation active feedback to matched button
        if (btnId) {
            const buttonElement = document.getElementById(btnId);
            if (buttonElement) {
                buttonElement.classList.add('keyboard-active');
                setTimeout(() => {
                    buttonElement.classList.remove('keyboard-active');
                }, 100);
            }
        }
    });
});
