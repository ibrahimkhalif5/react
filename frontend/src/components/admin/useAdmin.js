import { useContext } from 'react'
import AdminContext from './adminContext'

export default function useAdmin() {
  return useContext(AdminContext)
}
