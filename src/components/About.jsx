function About({ bio, title = "About Me" }) {
  return (
    <section className="about-section">
      <h3 className="section-title">{title}</h3>
      <p className="bio-text">
        {bio || "I am a Computer Engineering student passionate about modern web technologies including React, Node.js, Express, and MongoDB."}
      </p>
    </section>
  );
}

export default About;