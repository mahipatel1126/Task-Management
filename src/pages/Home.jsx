import About from '../components/About';
import Skills from '../components/Skills';
import Footer from '../components/Footer';
import heroImage from '../../general-profile-picture.png';

function Home() {
  const technicalSkills = [
    'HTML5 & CSS3',
    'JavaScript (ES6+)',
    'React.js & Vite',
    'Node.js & Express.js',
    'MongoDB & Mongoose',
    'REST APIs & Postman',
    'Git & GitHub'
  ];

  return (
    <div className="portfolio-page home-page">
      <section className="home-hero">
        <div className="home-hero__photo-wrap">
          <img src={heroImage} alt="Mahi Patel" className="home-hero__photo" />
        </div>

        <div className="home-hero__content">
          <p className="home-hero__eyebrow">Hello, I am</p>
          <h1 className="home-hero__name">Mahi Patel</h1>
          <p className="home-hero__title">Computer Engineering Student | Full Stack Developer</p>
          <About
            bio="I enjoy building practical web experiences with a focus on clean design, responsive interfaces, and efficient backend integration."
          />
        </div>
      </section>

      <Skills skillList={technicalSkills} />

      <Footer
        name="Mahi Patel"
        email="mahi@example.com"
        year={2026}
      />
    </div>
  );
}

export default Home;
