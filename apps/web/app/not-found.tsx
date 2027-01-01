import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap section">
      <h1 className="page-title">Page not found</h1>
      <p className="lead mt-6">The link may be old or mistyped.</p>
      <Link href="/" className="btn btn-fill mt-8">Go to the home page</Link>
    </div>
  );
}
