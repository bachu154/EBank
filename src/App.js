import React, { useState, useEffect } from 'react'
import { Route, Switch, Redirect, useHistory } from 'react-router-dom'
import Cookies from 'js-cookie'

const loginImgUrl = 'https://assets.ccbp.in/frontend/react-js/ebank-login-img.png'
const websiteLogoUrl = 'https://assets.ccbp.in/frontend/react-js/ebank-logo-img.png'
const digitalCardUrl = 'https://assets.ccbp.in/frontend/react-js/ebank-digital-card-img.png'
const notFoundImgUrl = 'https://assets.ccbp.in/frontend/react-js/ebank-not-found-img.png'

const loginApiUrl = 'https://apis.ccbp.in/ebank/login'

const Login = () => {
  const [userId, setUserId] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const history = useHistory()

  const onSubmit = async e => {
    e.preventDefault()
    if (userId === '' && pin === '') {
      setError('Invalid user ID and PIN')
      return
    } else if (userId === '') {
      setError('Invalid user ID')
      return
    } else if (pin === '') {
      setError('Invalid PIN')
      return
    }

    const userDetails = { user_id: userId, pin }
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }

    const response = await fetch(loginApiUrl, options)
    const data = await response.json()
    if (response.ok) {
      Cookies.set('jwt_token', data.jwt_token, { expires: 30 })
      history.replace('/')
    } else {
      setError(data.error_msg)
    }
  }

  const token = Cookies.get('jwt_token')
  if (token !== undefined) {
    return <Redirect to="/" />
  }

  return (
    <div className="login-container">
      <img src={loginImgUrl} alt="website login" />
      <form onSubmit={onSubmit}>
        <h1>Welcome Back</h1>
        <label htmlFor="userId">User ID</label>
        <input
          id="userId"
          type="text"
          value={userId}
          onChange={e => setUserId(e.target.value)}
        />

        <label htmlFor="pin">PIN</label>
        <input
          id="pin"
          type="password"
          value={pin}
          onChange={e => setPin(e.target.value)}
        />

        <button type="submit">Login</button>
        {error && <p className="error-msg">{error}</p>}
      </form>
    </div>
  )
}

const Home = () => {
  const history = useHistory()

  const onLogout = () => {
    Cookies.remove('jwt_token')
    history.replace('/ebank/login')
  }

  const token = Cookies.get('jwt_token')
  if (token === undefined) {
    return <Redirect to="/ebank/login" />
  }

  return (
    <div className="home-container">
      <img src={websiteLogoUrl} alt="website logo" className="home-logo" />
      <h1>Your Flexibility, Our Excellence</h1>
      <img src={digitalCardUrl} alt="digital card" />
      <button className="logout-button" onClick={onLogout}>
        Logout
      </button>
    </div>
  )
}

const NotFound = () => (
  <div className="not-found-container">
    <img src={notFoundImgUrl} alt="not found" />
    <h1>Page Not Found</h1>
    <p>We are sorry, the page you requested could not be found</p>
  </div>
)

const ProtectedRoute = ({ component: Component, ...rest }) => {
  const token = Cookies.get('jwt_token')
  return (
    <Route
      {...rest}
      render={props =>
        token !== undefined ? (
          <Component {...props} />
        ) : (
          <Redirect to="/ebank/login" />
        )
      }
    />
  )
}

const App = () => (
  <Switch>
    <Route exact path="/ebank/login" component={Login} />
    <ProtectedRoute exact path="/" component={Home} />
    <Route component={NotFound} />
  </Switch>
)

export default App
