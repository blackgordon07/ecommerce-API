# E-commerce API

## Description
This project is an E-commerce API designed to handle the backend operations of an online store. It provides endpoints for managing products, categories, users, orders, and more.

## Features
- User authentication and authorization
- Product and category management
- Order creation and tracking
- Cart functionality
- RESTful API design
- Secure and scalable

## Technologies Used
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JSON Web Tokens (JWT)
- **Other Tools**: dotenv, bcrypt

## Installation

1. Clone the repository:
    ```bash
    git clone https://github.com/your-username/ecommerce_API.git
    ```
2. Navigate to the project directory:
    ```bash
    cd ecommerce_API
    ```
3. Install dependencies:
    ```bash
    npm install
    ```
4. Set up environment variables:
    - Create a `.env` file in the root directory.
    - Add the required variables (e.g., `DB_URI`, `JWT_SECRET`).

5. Start the server:
    ```bash
    npm start
    ```

## API Endpoints
| Method | Endpoint           | Description                |
|--------|--------------------|----------------------------|
| GET    | /api/products      | Get all products           |
| POST   | /api/products      | Add a new product          |
| GET    | /api/orders        | Get all orders             |
| POST   | /api/auth/register | Register a new user        |
| POST   | /api/auth/login    | Log in a user              |

## Contributing
Contributions are welcome! Please fork the repository and submit a pull request.

## License
This project is licensed under the [MIT License](LICENSE).

## Contact
For questions or feedback, please contact gordonadanyi@gmail.com