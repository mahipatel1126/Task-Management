function Footer({ name = "Mahi Patel", email = "mahi@example.com", year = 2026 }) {
  return (
    <footer className="footer-component">
      <p>© {year} {name}. All rights reserved.</p>
      <p className="footer-contact">Contact: <a href={`mailto:${email}`}>{email}</a></p>
    </footer>
  );
}

export default Footer;