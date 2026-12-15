import app from "./app.js";
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`MeetSpace API is running on port http://localhost:${PORT}`);
});