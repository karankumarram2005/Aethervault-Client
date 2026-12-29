import { createBrowserRouter, RouterProvider } from "react-router-dom";
import DirectoryView from "./DirectoryView";
import Register from "./Register";
import "./App.css";
import Login from "./Login";
import UsersPage from "./UsersPage";
import FileViewer from "./FileViewer";
import LegalPage from "./LegalPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <DirectoryView />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/users",
    element: <UsersPage />,
  },
  {
    path: "/directory/:dirId",
    element: <DirectoryView />,
  },
  {
    path: "/view/:fileId",
    element: <FileViewer />,
  },
  {
    path: "/privacy",
    element: <LegalPage mode="privacy" />,
  },
  {
    path: "/terms",
    element: <LegalPage mode="terms" />,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
