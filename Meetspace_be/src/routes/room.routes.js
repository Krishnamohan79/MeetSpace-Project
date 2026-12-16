
import express from "express";
import {
    getAllRooms,
    checkAvailability,
    getRoomById,
    createRoom,
    updateRoom,
    deleteRoom
} from "../controllers/room.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";
import { authorizePermissions } from "../middleware/authorize.middleware.js";

const router = express.Router();

// View all rooms
router.get("/", authenticateToken, authorizePermissions("ROOM_VIEW"), getAllRooms);

// Check room availability
router.get("/availability", authenticateToken, authorizePermissions("ROOM_VIEW"), checkAvailability);

// View room by ID
router.get("/:roomId", authenticateToken, authorizePermissions("ROOM_VIEW"), getRoomById);

// Create room
router.post("/", authenticateToken, authorizePermissions("ROOM_CREATE"), createRoom);

// Update room
router.put("/:roomId", authenticateToken, authorizePermissions("ROOM_UPDATE"), updateRoom);

// Delete room
router.delete("/:roomId", authenticateToken, authorizePermissions("ROOM_DELETE"), deleteRoom);

export default router;
