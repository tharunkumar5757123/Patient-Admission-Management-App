import Icon from "./Icon";

function Stats({ patients }) {
  const admitted = patients.filter((patient) => patient.status === "Admitted").length;
  const discharged = patients.filter((patient) => patient.status === "Discharged").length;

  return (
    <section className="stats">
      <article>
        <span className="stat-icon blue"><Icon type="users" /></span>
        <div><b>{patients.length}</b><small>Total patients</small></div>
      </article>
      <article>
        <span className="stat-icon green"><Icon type="check" /></span>
        <div><b>{admitted}</b><small>Currently admitted</small></div>
      </article>
      <article>
        <span className="stat-icon purple"><Icon type="check" /></span>
        <div><b>{discharged}</b><small>Discharged</small></div>
      </article>
    </section>
  );
}

export default Stats;
