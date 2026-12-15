import Product from './Product'
import Navbar from '../../../global/components/navbar/Navbar'
import RatingSummaryAndReviews from './RatingSummaryAndReviews'
import { useParams } from 'react-router-dom'

const ProductDetails = () => {
    const {id} = useParams();
  return (
    <>
    <Navbar />
    <Product id ={id}/>
    <RatingSummaryAndReviews id={id} />
    </>

  )
}

export default ProductDetails