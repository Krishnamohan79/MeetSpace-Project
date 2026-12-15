
import express from "express";
import {
getAllRooms,
checkAvailability,
getRoomById,
createRoom,
updateRoom,
deleteRoom
} from "../controllers/room.controller.js";

const router = express.Router();

router.get("/", getAllRooms);

router.get("/availability", checkAvailability);

router.get("/:roomId", getRoomById);

router.post("/", createRoom);

router.put("/:roomId", updateRoom);

router.delete("/:roomId", deleteRoom);

export default router;
