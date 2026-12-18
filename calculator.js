
function createCalculator() {
    let value = "0";
    let exact = null;
    let left = null;
    let operation = "";
    let replace = false;

    function clear() {
        value = "0";
        exact = null;
        left = null;
        operation = "";
        replace = false;
    }

    function result(number) {
        if (!Number.isFinite(number)) {
            clear();
            value = "Erreur";
        } else {
            exact = number;
            value = String(Number(number.toPrecision(12)));
        }
        replace = true;
    }

    function evaluatePair() {
        const right = exact ?? Number(value);

        if (operation === "+") result(left + right);
        if (operation === "-") result(left - right);
        if (operation === "*") result(left * right);
        if (operation === "/") result(left / right);

        operation = "";
        left = null;
    }

    function press(key) {
        if (key === "clear") clear();
        if (value === "Erreur" && /^[0-9.]$/.test(key)) clear();

        if (key === "back") {
            if (replace) return;
            value = value.slice(0, -1) || "0";
        } else if (value === "Erreur") {
            return;
        } else if (/^[0-9.]$/.test(key)) {
            if (replace) value = "0";

            exact = null;
            replace = false;

            if (key === "." && value.includes(".")) return;
            if (value.replace(".", "").length >= 12 && key !== ".") return;

            value = value === "0" && key !== "." ? key : value + key;
        } else if (key === "%") {
            if (operation && replace) return;

            const base = operation === "+" || operation === "-" ? left : 1;

            result(base * (exact ?? Number(value)) / 100);

            if (operation) evaluatePair();
        } else if (["+", "-", "*", "/"].includes(key)) {
            if (operation && !replace) evaluatePair();
            if (value === "Erreur") return;

            left = exact ?? Number(value);
            operation = key;
            replace = true;
        } else if (key === "=" && operation && !replace) {
            evaluatePair();
        }
    }

    return {
        press,
        get value() {
            return value;
        },
        get expression() {
            if (!operation) return "";

            const symbol = {
                "*": "×",
                "/": "÷",
                "-": "−",
                "+": "+"
            };

            return String(left).replace(".", ",") + " " + symbol[operation];
        }
    };
}
