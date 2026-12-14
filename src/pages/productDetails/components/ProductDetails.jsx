import React from 'react'
import Product from './Product'
import Navbar from '../../../global/components/navbar/Navbar'
import RatingSummaryAndReviews from './RatingSummaryAndReviews'
import { useParams } from 'react-router-dom'

const ProductDetails = () => {
    const {id} = useParams();
    console.log("Product ID:", id);
  return (
    <>
    <Navbar />
    <Product id ={id}/>
    <RatingSummaryAndReviews />
    </>

  )
}

export default ProductDetails