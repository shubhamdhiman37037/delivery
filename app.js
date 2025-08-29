const express = require("express");
require("dotenv").config();
require("./config/DBconnect").connectDB();
const userRouter = require("./routers/userRoute");
const path = require("path");
const fileUpload = require("express-fileupload");
const app = express();
app.use(express.static("public"));

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);
app.set("views", path.join(__dirname, "views"));

app.use("/api", userRouter);

app.get("/reset-password/:token", (req, res) => {
  const { token } = req.params;
  res.render("resetPass", { token });
});
app.listen(process.env.PORT, () => {
  console.log(`server is running on ${process.env.PORT}`);
});
