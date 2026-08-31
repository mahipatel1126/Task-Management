import { useState } from 'react';

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    console.log('Contact form submitted:', formData);
  };

  return (
    <div className="portfolio-page contact-page">
      <div className="contact-shell">
        <aside className="contact-details">
          <h2>Personal Contact Info</h2>
          <p className="contact-intro">
            Have any project queries, assignments, or professional collaboration requests? Get in touch directly!
          </p>

          <div className="contact-list">
            <div className="contact-item">
              <span className="contact-icon">👤</span>
              <div>
                <label>Full Name</label>
                <p>Mahi Patel</p>
              </div>
            </div>

            <div className="contact-item">
              <span className="contact-icon">✉️</span>
              <div>
                <label>Email</label>
                <p>mahiipatel@gmail.com</p>
              </div>
            </div>

            <div className="contact-item">
              <span className="contact-icon">💻</span>
              <div>
                <label>GitHub Profile</label>
                <a href="https://github.com/mahipatel1126" target="_blank" rel="noreferrer">
                  github.com/mahipatel1126
                </a>
              </div>
            </div>

            <div className="contact-item">
              <span className="contact-icon">💼</span>
              <div>
                <label>LinkedIn Profile</label>
                <a href="https://www.linkedin.com/in/mahi-patel-3b7421318/" target="_blank" rel="noreferrer">
                  linkedin.com/in/mahi-patel-3b7421318
                </a>
              </div>
            </div>
          </div>
        </aside>

        <section className="contact-form-panel">
          <h2>Send a Message</h2>
          <p className="contact-form-subtitle">
            Submit your feedback, comments, or questions below.
          </p>

          <form onSubmit={handleSubmit} className="contact-form">
            <div className="field-group">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
              />
            </div>

            <div className="field-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
              />
            </div>

            <div className="field-group">
              <label htmlFor="message">Your Message</label>
              <textarea
                id="message"
                name="message"
                rows="5"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your thoughts..."
              />
            </div>

            <div className="form-footer">
              <span>{formData.message.length}/500 characters</span>
              <button type="submit">Send Message</button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Contact;