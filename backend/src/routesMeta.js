export const routesMeta = [
  {
    method: "POST",
    path: "/api/users/register",
    auth: false,
    target: "http://127.0.0.1:3001/api/users/register",
  },
  {
    method: "POST",
    path: "/api/users/login",
    auth: false,
    target: "http://127.0.0.1:3001/api/users/login",
  },
  {
    method: "GET",
    path: "/api/users",
    auth: true,
    target: "http://127.0.0.1:3001/api/users",
  },
  {
    method: "PUT",
    path: "/api/users/:id",
    auth: true,
    target: "http://127.0.0.1:3001/api/users/:id",
  },
  {
    method: "DELETE",
    path: "/api/users/:id",
    auth: true,
    target: "http://127.0.0.1:3001/api/users/:id",
  },
];
