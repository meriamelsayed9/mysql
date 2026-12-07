const express = require("express");
const mysql = require("mysql2");

const app = express();

app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "retail_store"
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
        return;
    }

    console.log("Connected to MySQL database");
});

app.get("/", (req, res) => {
    res.json({
        message: "Retail Store API is running"
    });
});

app.get("/suppliers", (req, res) => {
    const sql = "SELECT * FROM Suppliers";

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});

app.get("/suppliers/:id", (req, res) => {
    const sql = "SELECT * FROM Suppliers WHERE SupplierID = ?";

    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.json(results[0]);
    });
});

app.post("/suppliers", (req, res) => {
    const { SupplierName, ContactNumber } = req.body;

    if (!SupplierName || !ContactNumber) {
        return res.status(400).json({
            message: "SupplierName and ContactNumber are required"
        });
    }

    const sql = `
        INSERT INTO Suppliers (SupplierName, ContactNumber)
        VALUES (?, ?)
    `;

    db.query(
        sql,
        [SupplierName, ContactNumber],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Supplier created successfully",
                SupplierID: result.insertId
            });
        }
    );
});

app.put("/suppliers/:id", (req, res) => {
    const { SupplierName, ContactNumber } = req.body;

    if (!SupplierName || !ContactNumber) {
        return res.status(400).json({
            message: "SupplierName and ContactNumber are required"
        });
    }

    const sql = `
        UPDATE Suppliers
        SET SupplierName = ?, ContactNumber = ?
        WHERE SupplierID = ?
    `;

    db.query(
        sql,
        [SupplierName, ContactNumber, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Supplier not found"
                });
            }

            res.json({
                message: "Supplier updated successfully"
            });
        }
    );
});

app.delete("/suppliers/:id", (req, res) => {
    const sql = "DELETE FROM Suppliers WHERE SupplierID = ?";

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Supplier not found"
            });
        }

        res.json({
            message: "Supplier deleted successfully"
        });
    });
});

app.get("/products", (req, res) => {
    const sql = `
        SELECT
            Products.ProductID,
            Products.ProductName,
            Products.Price,
            Products.StockQuantity,
            Products.SupplierID,
            Suppliers.SupplierName
        FROM Products
        JOIN Suppliers
        ON Products.SupplierID = Suppliers.SupplierID
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});

app.get("/products/:id", (req, res) => {
    const sql = `
        SELECT
            Products.ProductID,
            Products.ProductName,
            Products.Price,
            Products.StockQuantity,
            Products.SupplierID,
            Suppliers.SupplierName
        FROM Products
        JOIN Suppliers
        ON Products.SupplierID = Suppliers.SupplierID
        WHERE Products.ProductID = ?
    `;

    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json(results[0]);
    });
});

app.post("/products", (req, res) => {
    const {
        ProductName,
        Price,
        StockQuantity,
        SupplierID
    } = req.body;

    if (
        !ProductName ||
        Price === undefined ||
        StockQuantity === undefined ||
        !SupplierID
    ) {
        return res.status(400).json({
            message: "All product fields are required"
        });
    }

    const sql = `
        INSERT INTO Products
        (ProductName, Price, StockQuantity, SupplierID)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [ProductName, Price, StockQuantity, SupplierID],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Product created successfully",
                ProductID: result.insertId
            });
        }
    );
});

app.put("/products/:id", (req, res) => {
    const {
        ProductName,
        Price,
        StockQuantity,
        SupplierID
    } = req.body;

    if (
        !ProductName ||
        Price === undefined ||
        StockQuantity === undefined ||
        !SupplierID
    ) {
        return res.status(400).json({
            message: "All product fields are required"
        });
    }

    const sql = `
        UPDATE Products
        SET
            ProductName = ?,
            Price = ?,
            StockQuantity = ?,
            SupplierID = ?
        WHERE ProductID = ?
    `;

    db.query(
        sql,
        [
            ProductName,
            Price,
            StockQuantity,
            SupplierID,
            req.params.id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Product not found"
                });
            }

            res.json({
                message: "Product updated successfully"
            });
        }
    );
});

app.delete("/products/:id", (req, res) => {
    const sql = "DELETE FROM Products WHERE ProductID = ?";

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully"
        });
    });
});

app.get("/sales", (req, res) => {
    const sql = `
        SELECT
            Sales.SaleID,
            Sales.ProductID,
            Products.ProductName,
            Sales.QuantitySold,
            Sales.SaleDate
        FROM Sales
        JOIN Products
        ON Sales.ProductID = Products.ProductID
    `;

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});

app.get("/sales/:id", (req, res) => {
    const sql = `
        SELECT
            Sales.SaleID,
            Sales.ProductID,
            Products.ProductName,
            Sales.QuantitySold,
            Sales.SaleDate
        FROM Sales
        JOIN Products
        ON Sales.ProductID = Products.ProductID
        WHERE Sales.SaleID = ?
    `;

    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Sale not found"
            });
        }

        res.json(results[0]);
    });
});

app.post("/sales", (req, res) => {
    const {
        ProductID,
        QuantitySold,
        SaleDate
    } = req.body;

    if (!ProductID || !QuantitySold || !SaleDate) {
        return res.status(400).json({
            message: "All sale fields are required"
        });
    }

    const sql = `
        INSERT INTO Sales
        (ProductID, QuantitySold, SaleDate)
        VALUES (?, ?, ?)
    `;

    db.query(
        sql,
        [ProductID, QuantitySold, SaleDate],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.status(201).json({
                message: "Sale created successfully",
                SaleID: result.insertId
            });
        }
    );
});

app.put("/sales/:id", (req, res) => {
    const {
        ProductID,
        QuantitySold,
        SaleDate
    } = req.body;

    if (!ProductID || !QuantitySold || !SaleDate) {
        return res.status(400).json({
            message: "All sale fields are required"
        });
    }

    const sql = `
        UPDATE Sales
        SET
            ProductID = ?,
            QuantitySold = ?,
            SaleDate = ?
        WHERE SaleID = ?
    `;

    db.query(
        sql,
        [
            ProductID,
            QuantitySold,
            SaleDate,
            req.params.id
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Sale not found"
                });
            }

            res.json({
                message: "Sale updated successfully"
            });
        }
    );
});

app.delete("/sales/:id", (req, res) => {
    const sql = "DELETE FROM Sales WHERE SaleID = ?";

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Sale not found"
            });
        }

        res.json({
            message: "Sale deleted successfully"
        });
    });
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});