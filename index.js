import express from "express";
import bodyParser from "body-parser";
import pg from "pg";


const db = new pg.Client(
    {
        user: "postgres",
        host: "localhost",
        database: "MyBooks",
        password: "aslam007",
        port: 5432
    }
);
db.connect();
const app = express();
const port = 3000;

let books = [];

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/", async (req, res) => {
    books = []
    try {
        const result = await db.query("SELECT * FROM BOOKS ORDER BY rating DESC");

        result.rows.forEach((book) => {
            books.push(book);
        });

        res.render("index.ejs", { books: books });
    } catch (err) {
        console.log(`Error:${err}`);
    }

});
app.get("/add", async (req, res) => {
    res.render("add.ejs");

});
app.post("/added", async (req, res) => {

    const book = req.body;

    try {
        await db.query("INSERT INTO BOOKS (isbn , description , personal_notes, rating) VALUES ($1,$2,$3,$4)",
            [book.isbn, book.description, book.personal_notes, book.rating]);
        res.redirect("/");
    } catch (err) {
        console.log(err);
    }
});

app.get("/edit", async (req, res) => {

    const id = req.query.id;
    console.log(id);
    const result = await db.query(
        "SELECT * FROM books WHERE id = $1",
        [id]
    );
    console.log(result.rows);
    res.render("edit.ejs", { book: result.rows[0] });
});
app.post("/editcom", async (req, res) => {
    const book = req.body;
    console.log(book);
    try {
        await db.query(`UPDATE books SET isbn = $1, description = $2, personal_notes = $3, rating = $4 WHERE id=$5`,
            [book.isbn, book.description, book.personal_notes, book.rating, book.id]
        );
        res.redirect("/");
    } catch (err) {
        console.log(err);
    }
});
app.get("/notes", async(req, res) => {
    const id = req.query.id;
    
    try {
        const result = await db.query(
            "SELECT * FROM books WHERE id = $1",
            [id]
        );
        const book = result.rows[0];
        console.log("Personal notes:", book.personal_notes);

        res.render("personalnotes.ejs", { books: book });
    } catch (err) {
        console.log("Error:", err);
        res.status(500).send("Server error");
    }
});
app.get("/delete",async(req,res)=>{
    const id = req.query.id;
    try{
        const result = await db.query(
            "DELETE FROM BOOKS WHERE id = $1",
            [id]
        );
        res.redirect("/");
    }catch(err){
        console.log(err);
    }
})
app.listen(port, () => {
    console.log(`Listening on port:${port}`);
});