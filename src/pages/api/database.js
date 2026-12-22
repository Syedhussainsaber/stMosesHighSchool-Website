import { firestore } from "../../../firebaseConfig"
import { addDoc, collection } from "firebase/firestore"
import {toast} from "react-toastify" 


const userRef = collection(firestore,"users")

// Resolves to true once the enquiry is saved, so the form knows it can clear.
export const contactData = async (data)=>{
  if(data.name === "" || data.email === "" || data.mobNo.length !== 10){
    toast.error("Provide Sufficient Details")
    return false
  }

  try{
    await addDoc(userRef,data)
    toast.success("Submitted Successfully")
    return true
  }
  catch(err){
    console.log(err)
    toast.error("Something Error")
    return false
  }
}
