import { RequestFlow } from "./request-flow";

const FOLDERS = `client/
  src/api/products.js
server/
  app.js
  db.js
  routes/products.js
  middleware/auth.js
  middleware/validate.js
  middleware/errorHandler.js
  controllers/products.js
  models/products.js
  .env`;

const TABLE = `CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP
    DEFAULT CURRENT_TIMESTAMP
);`;

export default function Home() {
  return (
    <main>
      <h1>React se MySQL tak, aur wapas</h1>
      <p className="lead">
        Ek request chuniye aur dekhiye wo Express ke kin steps se guzarti hai. Example: products API.
      </p>
      <RequestFlow />
      <section className="more">
        <div>
          <h2>Folder structure</h2>
          <pre tabIndex={0}>{FOLDERS}</pre>
        </div>
        <div>
          <h2>MySQL table</h2>
          <pre tabIndex={0}>{TABLE}</pre>
        </div>
      </section>
    </main>
  );
}
