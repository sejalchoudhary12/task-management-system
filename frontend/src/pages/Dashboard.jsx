// function Dashboard() {
//   return (
//     <div>
//       <h1>Dashboard</h1>
//       <p>Welcome to Task Management System 🚀</p>
//     </div>
//   );
// }


import { useEffect, useState } from "react";
import axios from "axios";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/task")
      .then((res) => {
        console.log("FULL RESPONSE:",res.data);
        console.log("TASKS ONLY",res.data.tasks);
        setTasks(res.data.tasks);
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);


return (
    <div>
      <h1>Task Dashboard</h1>

      {tasks.map((task) => (
        <div key={task._id}>
          <h3>{task.title}</h3>
        </div>
      ))}
    </div>
  );
};
  export default Dashboard;