const request = require("supertest");
const { Pool } = require("pg");
jest.mock("pg");
const mockPool = {
  query: jest.fn()
};
Pool.mockImplementation(() => mockPool);
const app = require("./app");
beforeEach(() => {
  mockPool.query.mockReset();
});
test("GET / should display tasks", async () => {
  mockPool.query
    .mockResolvedValueOnce({}) 
    .mockResolvedValueOnce({
      rows: [{ id: 1, title: "Learn Devops" }]
    });
  const res = await request(app).get("/");
  expect(res.status).toBe(200);
  expect(res.text).toContain("My Tasks");
  expect(res.text).toContain("Learn Devops");
});
test("POST /add should add a task", async () => {
  mockPool.query.mockResolvedValueOnce({});
  const res = await request(app)
    .post("/add")
    .type("form")
    .send({ title: "Learn docker" });
  expect(mockPool.query).toHaveBeenCalledWith(
    "INSERT INTO tasks (title) VALUES ($1)",
    ["Learn docker"]
  );
  expect(res.status).toBe(302);
  expect(res.headers.location).toBe("/");
});
test("GET / should handle database errors", async () => {
  mockPool.query.mockRejectedValueOnce(
    new Error("DB Error")
  );
  const res = await request(app).get("/");
  expect(res.status).toBe(500);
  expect(res.text).toContain("DB error: DB Error");
});
