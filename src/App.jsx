import { useEffect } from 'react'
import { Provider, useDispatch, useSelector } from 'react-redux'
import Router from './Router'
import store from './store/store'
import { fetchProfile } from './store/authSlice'
import { fetchCart } from './store/cartSlice'

// Load the saved user and cart when a token is in local storage.
function Session() {
  const dispatch = useDispatch()
  const token = useSelector((state) => state.auth.token)

  useEffect(() => {
    if (!token) return
    dispatch(fetchProfile())
    dispatch(fetchCart())
  }, [token, dispatch])

  return <Router />
}

function App() {
  return (
    <>
      <Provider store={store}>
        <Session />
      </Provider>
    </>
  )
}

export default App
