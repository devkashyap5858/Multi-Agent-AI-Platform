import express from "express";
import {
  createConversation,
  getConversation,
  getMessages,
  saveMessage,
  updateConversationTitle,
} from "../controllers/chat.controller.js";

const chatRouter = express.Router();

chatRouter.post("/create-conversation", createConversation);

chatRouter.get("/get-conversation", getConversation);

chatRouter.post("/save-message", saveMessage);

chatRouter.put("/update-conversation-title", updateConversationTitle);

chatRouter.get("/get-messages/:conversationId", getMessages);

export default chatRouter;
