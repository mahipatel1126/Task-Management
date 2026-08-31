function Header({ name = "Mahi Patel", title = "Student Portfolio", themeColor }) {
  return (
    <header 
      className="header-component"
      style={themeColor ? { borderLeftColor: themeColor } : {}}
    >
      <h2 className="header-name">{name}</h2>
      <p className="header-subtitle">{title}</p>
    </header>
  );
}

export default Header;