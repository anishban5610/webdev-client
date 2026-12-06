import MongoDBConnection from "./MongoDBConnection";
import Todos from "./Todos";
import Users from "./Users";

export default function Lab6() {
  return (
    <div id="wd-lab6" className="p-2 font-serif text-sm text-black">
      <h2 className="mb-3 text-xl font-bold">Lab 6</h2>
      <p>Programming MongoDB with Mongoose. These demos call <code>/api/lab6</code> on this site, which forwards requests to the Express server.</p>
      <MongoDBConnection />
      <Todos />
      <Users />
    </div>
  );
}
