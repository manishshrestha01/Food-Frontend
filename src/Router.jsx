import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Product from './pages/home/components/Product'
import Cart from './pages/cart/Cart'
import Checkout from './pages/checkout/Checkout'
import Orders from './pages/orders/Orders'
import OrderDetails from './pages/orders/OrderDetails'
import Profile from './pages/home/components/Profile'
import ProductDetails from './pages/productDetails/components/ProductDetails'
import ReviewDetails from './pages/productDetails/components/ReviewDetails'

const Router = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Product />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/cart' element={<Cart />} />
        <Route path='/checkout' element={<Checkout />} />
        <Route path='/orders' element={<Orders />} />
        <Route path='/orders/:id' element={<OrderDetails />} />
        <Route path='/profile' element={<Profile />} />
        <Route path='/write-review/:id' element={<ReviewDetails />} />
        <Route path='/product-details/:id' element={<ProductDetails />} />

      </Routes>
      </BrowserRouter>
  )
}

export default Router
