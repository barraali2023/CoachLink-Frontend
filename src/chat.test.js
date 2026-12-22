import axios from "axios";
import { authHeader } from "./utils/auth";
import { apiOrigin, socketOrigin } from "./utils/origins";
import { connectChatWebSocket, fetchConversationsFromBackend } from "./Pages/player/playerlayout/messagesPlayer/api-MessagesPlayer";

jest.mock("axios", () => ({ get: jest.fn() }));

const originalSocket = global.WebSocket;
afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  global.WebSocket = originalSocket;
});

test("anonymous requests omit authorization", () => {
  expect(authHeader()).toEqual({});
});

test("conversation list uses the current session token", async () => {
  sessionStorage.setItem("access_token", "sample");
  axios.get.mockResolvedValueOnce({ data: [{ id: 8 }] });
  expect(await fetchConversationsFromBackend()).toEqual([{ id: 8 }]);
  expect(axios.get).toHaveBeenCalledWith(apiOrigin + "/api/chat/conversations/", {
    headers: { Authorization: "Bearer sample" },
  });
});

test("a message reaches the active conversation callback", () => {
  localStorage.setItem("access_token", "sample");
  global.WebSocket = jest.fn();
  const receive = jest.fn();
  const socket = connectChatWebSocket(8, receive);
  expect(global.WebSocket).toHaveBeenCalledWith(socketOrigin + "/ws/chat/8/?token=sample");
  socket.onmessage({ data: JSON.stringify({ content: "Hello" }) });
  expect(receive).toHaveBeenCalledWith({ content: "Hello" });
});
