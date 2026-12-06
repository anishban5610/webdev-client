import MongoDBConnection from "./MongoDBConnection";
import Todos from "./Todos";

export default function Lab6() {
  return (
    <div id="wd-lab6">
      <h2>Lab 6</h2>
      <p>Programming MongoDB with Mongoose.</p>
      <MongoDBConnection />
      <Todos />
    </div>
  );
}
