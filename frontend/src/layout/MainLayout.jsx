import { Outlet, Link } from "react-router-dom";

function MainLayout() {
  return (
    <>
      <nav className="navbar navbar-light bg-light px-3">
        <Link className="navbar-brand">  Road Guardian</Link>

        <div>
          <Link to="/login" className="btn btn-primary me-2">Login</Link>
          <Link to="/register" className="btn btn-success">Register</Link>
        </div>
      </nav>

      <div className="container mt-4">
        <Outlet />
      </div>
    </>
  );
}

export default MainLayout;