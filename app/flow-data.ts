// The content of the request flow: the diagram's nodes and arrows, the code
// behind each node, and the steps of each example request.

export type NodeId =
  | "react"
  | "middleware"
  | "auth"
  | "validate"
  | "controller"
  | "model"
  | "mysql"
  | "json"
  | "error401"
  | "error400"
  | "error500";

type Point = [x: number, y: number];

type FlowNode = {
  shape: "pill" | "box" | "diamond" | "cylinder";
  color: string;
  title: string;
  subtitle: string;
  heading: string; // shown above the explanation of the current step
  wide: Point; // centre of the node in the wide diagram
  narrow: Point; // centre of the node in the narrow diagram
};

const GREY = "#5b5f66";
const BROWN = "#6b3f22";
const BLUE = "#213f70";
const PURPLE = "#65296b";
const GREEN = "#23683a";
const RED = "#7a2626";

export const NODES: Record<NodeId, FlowNode> = {
  react: { shape: "pill", color: GREY, title: "React client", subtitle: "fetch / axios", heading: "React client", wide: [90, 90], narrow: [115, 45] },
  middleware: { shape: "box", color: BROWN, title: "1. Middleware", subtitle: "cors, json, router", heading: "Middleware", wide: [285, 90], narrow: [115, 155] },
  auth: { shape: "diamond", color: BROWN, title: "2. Auth:", subtitle: "token sahi?", heading: "Auth", wide: [480, 90], narrow: [115, 280] },
  validate: { shape: "diamond", color: BROWN, title: "3. Validate:", subtitle: "data sahi?", heading: "Validate", wide: [680, 90], narrow: [115, 420] },
  controller: { shape: "box", color: BLUE, title: "4. Controller", subtitle: "req / res", heading: "Controller", wide: [880, 90], narrow: [115, 550] },
  model: { shape: "box", color: PURPLE, title: "5. Model", subtitle: "SQL query", heading: "Model", wide: [1085, 90], narrow: [115, 665] },
  mysql: { shape: "cylinder", color: GREEN, title: "6. MySQL", subtitle: "products table", heading: "MySQL", wide: [1085, 235], narrow: [115, 785] },
  error401: { shape: "pill", color: RED, title: "401", subtitle: "Unauthorized", heading: "401 Unauthorized", wide: [480, 235], narrow: [300, 280] },
  error400: { shape: "pill", color: RED, title: "400", subtitle: "Bad Request", heading: "400 Bad Request", wide: [680, 235], narrow: [300, 420] },
  json: { shape: "pill", color: GREEN, title: "7. JSON", subtitle: "200 ya 201", heading: "JSON", wide: [880, 235], narrow: [300, 550] },
  error500: { shape: "pill", color: RED, title: "500", subtitle: "Server Error", heading: "500 Server Error", wide: [1085, 365], narrow: [300, 785] },
};

export type Edge = {
  from: NodeId;
  to: NodeId;
  label?: string;
  twoWay?: boolean;
};

export const EDGES: Edge[] = [
  { from: "react", to: "middleware", label: "request" },
  { from: "middleware", to: "auth" },
  { from: "auth", to: "validate", label: "Haan" },
  { from: "validate", to: "controller", label: "Haan" },
  { from: "controller", to: "model", label: "calls", twoWay: true },
  { from: "model", to: "mysql", label: "query", twoWay: true },
  { from: "auth", to: "error401", label: "Nahi" },
  { from: "validate", to: "error400", label: "Nahi" },
  { from: "controller", to: "json", label: "result" },
  { from: "mysql", to: "error500", label: "DB error" },
  { from: "error401", to: "react" },
  { from: "error400", to: "react" },
  { from: "json", to: "react" },
  { from: "error500", to: "react" },
];

type Method = "GET" | "POST";
type Snippet = { file: string; code: string };

const CLIENT_CODE: Record<Method, Snippet> = {
  GET: {
    file: "client/src/api/products.js",
    code: `export async function getProducts(token) {
  const res = await fetch('/api/products', {
    headers: { Authorization: \`Bearer \${token}\` },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.message);
  return body;
}`,
  },
  POST: {
    file: "client/src/api/products.js",
    code: `export async function createProduct(data, token) {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: \`Bearer \${token}\`,
    },
    body: JSON.stringify(data),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.message);
  return body;
}`,
  },
};

const authCode: Snippet = {
  file: "server/middleware/auth.js",
  code: `module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Login zaroori hai' });
  }
  next();
};`,
};

const validateCode: Snippet = {
  file: "server/middleware/validate.js",
  code: `module.exports = (req, res, next) => {
  const { name, price } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()
      || typeof price !== 'number' || !(price > 0)) {
    return res.status(400).json({
      message: 'Name aur sahi price dijiye',
    });
  }
  next();
};`,
};

const controllerCode: Snippet = {
  file: "server/controllers/products.js",
  code: `exports.list = async (req, res, next) => {
  try {
    res.json(await Product.findAll());
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) { next(err); }
};`,
};

const SERVER_CODE: Record<Exclude<NodeId, "react">, Snippet> = {
  middleware: {
    file: "server/app.js",
    code: `const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/api/products', productRoutes);
app.use(errorHandler); // hamesha sabse last

// routes/products.js
router.get('/', auth, controller.list);
router.post('/', auth, validate, controller.create);`,
  },
  auth: authCode,
  validate: validateCode,
  controller: controllerCode,
  model: {
    file: "server/models/products.js",
    code: `exports.findAll = async () => {
  const [rows] = await pool.query(
    'SELECT id, name, price FROM products');
  return rows;
};

exports.create = async ({ name, price }) => {
  const [result] = await pool.execute(
    'INSERT INTO products (name, price) VALUES (?, ?)',
    [name, price]);
  return { id: result.insertId, name, price };
};`,
  },
  mysql: {
    file: "server/db.js",
    code: `const mysql = require('mysql2/promise');

module.exports = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
});`,
  },
  json: controllerCode,
  error401: authCode,
  error400: validateCode,
  error500: {
    file: "server/middleware/errorHandler.js",
    code: `module.exports = (err, req, res, next) => {
  console.error(err); // asli error sirf server log mein
  res.status(500).json({ message: 'Server error' });
};`,
  },
};

export function codeFor(node: NodeId, method: Method): Snippet {
  return node === "react" ? CLIENT_CODE[method] : SERVER_CODE[node];
}

export type Step = {
  node: NodeId;
  skips?: NodeId; // a node the request passes through without stopping
  say: string;
  data: string;
};

type Scenario = { label: string; method: Method; steps: Step[] };

const send = (data: string): Step => ({
  node: "react",
  say: "React API ko HTTP request bhejta hai.",
  data,
});

const routeFound: Step = {
  node: "middleware",
  say: "Express CORS check karta hai, JSON body padhta hai aur sahi route dhoondhta hai.",
  data: "Route mila: /api/products",
};

const tokenValid: Step = {
  node: "auth",
  say: "JWT token check hota hai. Sahi hai, to next() se aage.",
  data: "Token valid",
};

const bodyValid: Step = {
  node: "validate",
  say: "Body ke fields check hote hain, taaki galat data database tak na jaye.",
  data: "name aur price sahi hain",
};

const POST_PEN = 'POST /api/products  { "name": "Pen", "price": 20 }';

export const SCENARIOS: Scenario[] = [
  {
    label: "Data lana (GET)",
    method: "GET",
    steps: [
      send("GET /api/products"),
      routeFound,
      tokenValid,
      {
        node: "controller",
        skips: "validate",
        say: "GET mein body nahi hoti, isliye validate step skip hota hai. Controller model ko call karta hai.",
        data: "Product.findAll()",
      },
      { node: "model", say: "Model SQL query chalata hai.", data: "SELECT id, name, price FROM products" },
      { node: "mysql", say: "MySQL rows padh kar wapas deta hai.", data: "2 rows mili" },
      { node: "model", say: "Model rows controller ko return karta hai.", data: "Array of products" },
      { node: "controller", say: "Controller result ko response mein daalta hai.", data: "res.json(products)" },
      { node: "json", say: "JSON response client ki taraf jata hai.", data: "200 OK" },
      { node: "react", say: "React state update karta hai aur list screen par dikhti hai.", data: "setProducts(data)" },
    ],
  },
  {
    label: "Data save (POST)",
    method: "POST",
    steps: [
      send(POST_PEN),
      routeFound,
      tokenValid,
      bodyValid,
      { node: "controller", say: "Controller saaf data model ko deta hai.", data: "Product.create(req.body)" },
      {
        node: "model",
        say: "Values ? placeholders se jaati hain, isse SQL injection rukta hai.",
        data: "INSERT INTO products (name, price) VALUES (?, ?)",
      },
      { node: "mysql", say: "MySQL nayi row save karta hai aur uski id deta hai.", data: "insertId: 3" },
      { node: "model", say: "Model naya product return karta hai.", data: '{ id: 3, name: "Pen", price: 20 }' },
      { node: "controller", say: "Controller status 201 set karta hai.", data: "res.status(201).json(product)" },
      { node: "json", say: "JSON response client ki taraf jata hai.", data: "201 Created" },
      { node: "react", say: "React naya product list mein jod deta hai.", data: "UI update" },
    ],
  },
  {
    label: "Token galat (401)",
    method: "GET",
    steps: [
      send("GET /api/products, bina token"),
      routeFound,
      { node: "auth", say: "Token nahi mila ya expire ho gaya. Request yahin ruk jaati hai.", data: "jwt.verify() fail" },
      {
        node: "error401",
        say: "Controller aur database tak kuch nahi pahunchta.",
        data: '401 { "message": "Login zaroori hai" }',
      },
      { node: "react", say: "React user ko login page par bhej sakta hai.", data: "Login dikhao" },
    ],
  },
  {
    label: "Data galat (400)",
    method: "POST",
    steps: [
      send('POST /api/products  { "name": "" }'),
      routeFound,
      tokenValid,
      { node: "validate", say: "Name khaali hai aur price nahi hai. Request yahin ruk jaati hai.", data: "Validation fail" },
      {
        node: "error400",
        say: "Database ko chhue bina error wapas jata hai.",
        data: '400 { "message": "Name aur sahi price dijiye" }',
      },
      { node: "react", say: "React form ke paas error message dikhata hai.", data: "Form error" },
    ],
  },
  {
    label: "Database error (500)",
    method: "POST",
    steps: [
      send(POST_PEN),
      routeFound,
      tokenValid,
      bodyValid,
      { node: "controller", say: "Controller model ko call karta hai.", data: "Product.create(req.body)" },
      { node: "model", say: "Model query bhejta hai.", data: "INSERT INTO products ..." },
      { node: "mysql", say: "MySQL band hai ya query fail ho gayi.", data: "ECONNREFUSED" },
      {
        node: "error500",
        say: "Error controller ke catch se next(err) hokar errorHandler tak jata hai.",
        data: '500 { "message": "Server error" }',
      },
      { node: "react", say: 'React "dobara koshish karein" dikhata hai.', data: "Retry button" },
    ],
  },
];
