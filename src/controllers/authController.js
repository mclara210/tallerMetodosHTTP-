const { getPool } = require("../database/connection")
const { handleError } = require("../utils/errorHandler")

// Login de usuario
const login = async (req, res) => {
  try {
    const { usuario, contrasena } = req.body

    if (!usuario || !contrasena) {
      return res.status(400).json({ message: "Usuario y contraseña son requeridos" })
    }

    const pool = getPool()
    const connection = await pool.getConnection()
    const [rows] = await connection.query(
      "SELECT id, rol, usuario FROM roles WHERE usuario = ? AND contrasena = ?",
      [usuario, contrasena]
    )
    connection.release()

    if (rows.length > 0) {
      res.status(200).json(rows[0])
    } else {
      res.status(401).json({ message: "Credenciales incorrectas" })
    }
  } catch (error) {
    handleError(res, error, "Error al verificar el inicio de sesión")
  }
}

// Registro de nuevo usuario
const register = async (req, res) => {
  try {
    const { usuario, contrasena, rol } = req.body

    if (!usuario || !contrasena) {
      return res.status(400).json({ message: "Usuario y contraseña son requeridos" })
    }

    const pool = getPool()
    const connection = await pool.getConnection()
    
    try {
      // Usar rol por defecto si no viene
      const rolFinal = rol || "vendedor"
      
      const [result] = await connection.query(
        "INSERT INTO roles (rol, usuario, contrasena) VALUES (?, ?, ?)",
        [rolFinal, usuario, contrasena]
      )

      res.status(201).json({
        message: "Usuario registrado con éxito",
        id: result.insertId,
        usuario,
        rol: rolFinal
      })
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "El nombre de usuario ya existe" })
      }
      throw err
    } finally {
      connection.release()
    }
  } catch (error) {
    console.error("Error en register:", error)
    res.status(500).json({ message: "Error en el servidor", error: error.message })
  }
}

// EXPORTAR AMBAS FUNCIONES
module.exports = {
  login,
  register
}