const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);
const multer = require("multer");

app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

io.on("connection", (socket) => {

  socket.on("joinRoom", ({ name, room }) => {
    socket.username = name;
    socket.room = room;
    socket.join(room);
  });

  socket.on("message", (msg) => {
    io.to(socket.room).emit("message", {
      name: socket.username,
      text: msg
    });
  });

  socket.on("audio", (audio) => {
    io.to(socket.room).emit("audio", {
      name: socket.username,
      audio
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });

});

app.post("/upload", upload.single("image"), (req, res) => {
  const filePath = "/uploads/" + req.file.filename;

  io.emit("image", {
    name: "image",
    url: filePath
  });

  res.send("ok");
});

http.listen(3000, () => {
  console.log("Aizain Chat Running");
});
