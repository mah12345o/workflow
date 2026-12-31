import type { ReactNode } from "react";
import type { FlowId } from "./flow-data";

// Extra tables that some flows show beside their code.
export const ASIDES: Partial<Record<FlowId, ReactNode>> = {
  route: (
    <>
      <h3>Matching happens in two places</h3>
      <div className="table" tabIndex={0} role="group" aria-label="Gateway and service matching compared">
        <table>
          <thead>
            <tr>
              <th scope="col">Where</th>
              <th scope="col">What it looks at</th>
              <th scope="col">Example</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Gateway</th>
              <td>Only the start of the URL: which service?</td>
              <td className="mono">
                /api/clients
                <br />→ 5002
              </td>
            </tr>
            <tr>
              <th scope="row">Service</th>
              <td>Method and full URL: which controller?</td>
              <td className="mono">
                GET /:id
                <br />→ getMyClientController
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The Gateway treats GET and POST the same. Telling them apart is the service&apos;s job, in client.routes.ts.
      </p>
    </>
  ),
  proxy: (
    <>
      <h3>What each proxy option does</h3>
      <div className="table" tabIndex={0} role="group" aria-label="Proxy options and what they do">
        <table>
          <thead>
            <tr>
              <th scope="col">Option</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="mono">target</th>
              <td>Which service to send the request to</td>
            </tr>
            <tr>
              <th scope="row" className="mono">changeOrigin</th>
              <td>Changes the Host header to match the target</td>
            </tr>
            <tr>
              <th scope="row" className="mono">pathRewrite</th>
              <td>Puts back the prefix that Express removed</td>
            </tr>
            <tr>
              <th scope="row" className="mono">on.proxyReq</th>
              <td>Changes the headers just before sending</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  ),
  token: (
    <>
      <h3>Any failed check returns a 401</h3>
      <div className="table" tabIndex={0} role="group" aria-label="Token checks and their error messages">
        <table>
          <thead>
            <tr>
              <th scope="col">What went wrong</th>
              <th scope="col">401 message</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">1. No &quot;Bearer &quot; at the start</th>
              <td className="bad">Authentication token is required</td>
            </tr>
            <tr>
              <th scope="row">2. Token is empty</th>
              <td className="bad">Invalid authorization format</td>
            </tr>
            <tr>
              <th scope="row">3. Bad signature or expired</th>
              <td className="bad">Invalid or expired token</td>
            </tr>
            <tr>
              <th scope="row">4. No user ID (sub)</th>
              <td className="bad">Invalid token payload</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  ),
  service: (
    <>
      <h3>Where the request can stop</h3>
      <div className="table" tabIndex={0} role="group" aria-label="Client service checks and their error messages">
        <table>
          <thead>
            <tr>
              <th scope="col">What went wrong</th>
              <th scope="col">Response</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">1. No secret</th>
              <td className="bad">403 Forbidden: Gateway access only</td>
            </tr>
            <tr>
              <th scope="row">1. Wrong secret</th>
              <td className="bad">403 Invalid Gateway credentials</td>
            </tr>
            <tr>
              <th scope="row">2. Username not in database</th>
              <td className="bad">404 User not found</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  ),
  repository: (
    <>
      <h3>What each part does</h3>
      <div className="table" tabIndex={0} role="group" aria-label="Parts of the Prisma query and what they do">
        <table>
          <thead>
            <tr>
              <th scope="col">Code</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="mono">findUnique</th>
              <td>Finds one row by a unique field, or gives null</td>
            </tr>
            <tr>
              <th scope="row" className="mono">where</th>
              <td>Which user: user_id must equal username</td>
            </tr>
            <tr>
              <th scope="row" className="mono">select</th>
              <td>Returns only the fields listed here</td>
            </tr>
            <tr>
              <th scope="row" className="mono">roles</th>
              <td>Also brings the role from the related table</td>
            </tr>
            <tr>
              <th scope="row" className="mono">return null</th>
              <td>Tells the Service that no user was found</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  ),
  validate: (
    <>
      <h3>What each failed check says</h3>
      <div className="table tall" tabIndex={0} role="group" aria-label="Validation checks and their error messages">
        <table>
          <thead>
            <tr>
              <th scope="col">What went wrong</th>
              <th scope="col">Message</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">1. Type not in the list</th>
              <td className="bad">Invalid account type</td>
            </tr>
            <tr>
              <th scope="row">2. Username or password empty</th>
              <td className="bad">Username and password are required</td>
            </tr>
            <tr>
              <th scope="row">2. Master password empty</th>
              <td className="bad">Master password is required</td>
            </tr>
            <tr>
              <th scope="row">3. Deposit below 0</th>
              <td className="bad">Deposit cannot be negative</td>
            </tr>
            <tr>
              <th scope="row">4. Partnership not a number</th>
              <td className="bad">partnershipPercentage must be a number</td>
            </tr>
            <tr>
              <th scope="row">4. Partnership below 0</th>
              <td className="bad">partnershipPercentage cannot be negative</td>
            </tr>
            <tr>
              <th scope="row">4. Partnership above 100</th>
              <td className="bad">partnershipPercentage cannot be more than 100</td>
            </tr>
            <tr>
              <th scope="row">5. Not CLIENT, and below 1</th>
              <td className="bad">partnershipPercentage is required</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  ),
};
