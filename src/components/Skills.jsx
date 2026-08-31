function Skills({ skillList = ["HTML", "CSS", "JavaScript", "React", "Node.js", "Express", "MongoDB", "Git"] }) {
  return (
    <section className="skills-section">
      <h3 className="section-title">Technical Skills</h3>
      <ul className="skills-list">
        {skillList.map((skill) => (
          <li key={skill} className="skill-item">
            {skill}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Skills;