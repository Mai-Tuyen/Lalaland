import { useNavigate } from "react-router-dom"

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <>
      <div>404 Not Found</div>
      <button className='rounded-md bg-blue-500 p-2 text-white' onClick={() => navigate(-1)}>
        Quay lại
      </button>
    </>
  )
}
