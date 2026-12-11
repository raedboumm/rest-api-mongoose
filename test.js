// test.js
// Checks the four routes against a temporary in-memory MongoDB: npm test
const assert = require("node:assert");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("./server");

(async () => {
  const mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await mongoose.model("User").syncIndexes(); // make sure the unique email index exists
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/users`;

  const call = async (method, path = "", body) => {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };

  try {
    // POST
    const created = await call("POST", "", { name: "Amira", email: "Amira@Example.com", age: 21 });
    assert.equal(created.status, 201);
    assert.equal(created.body.email, "amira@example.com");
    const id = created.body._id;
    assert.equal((await call("POST", "", { email: "x@example.com" })).status, 400, "name required");
    assert.equal((await call("POST", "", { name: "X", email: "not-an-email" })).status, 400, "valid email");
    assert.equal((await call("POST", "", { name: "Copy", email: "amira@example.com" })).status, 409, "unique email");

    // GET
    await call("POST", "", { name: "Youssef", email: "youssef@example.com" });
    const all = await call("GET");
    assert.equal(all.status, 200);
    assert.equal(all.body.length, 2);

    // PUT
    const updated = await call("PUT", `/${id}`, { age: 22 });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.age, 22);
    assert.equal(updated.body.name, "Amira");
    assert.equal((await call("PUT", `/${id}`, { age: -1 })).status, 400, "validators run on update");
    assert.equal((await call("PUT", `/${new mongoose.Types.ObjectId()}`, { age: 1 })).status, 404);
    assert.equal((await call("PUT", "/bad-id", { age: 1 })).status, 400);

    // DELETE
    assert.equal((await call("DELETE", `/${id}`)).status, 200);
    assert.equal((await call("DELETE", `/${id}`)).status, 404);
    assert.equal((await call("GET")).body.length, 1);

    console.log("All route checks passed");
  } finally {
    server.close();
    await mongoose.disconnect();
    await mongo.stop();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
