import App from './App';
import Login from './Login';
import logo from './logo.svg';
import './Main.css';
import {BrowserRouter as Router,Routes,Route} from 'react-router-dom'
function Main() {
  return (
    <div>
        <Router>
            <Routes>
                <Route path='/' element={<App />}/>
                <Route path='/login' element={<Login />}/>
            </Routes>
        </Router>
        
    </div>
  );
}

export default Main;
