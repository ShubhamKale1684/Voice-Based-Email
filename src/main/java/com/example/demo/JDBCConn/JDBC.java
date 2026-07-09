package com.example.demo.JDBCConn;

import java.sql.Connection;
import java.sql.DriverManager;

public class JDBC {

    private static final String URL =
        "jdbc:mysql://localhost:3306/emails";
    private static final String USER = "root";
    private static final String PASSWORD = "Akmm416awm";

    public static Connection getConnection() throws Exception {
        Class.forName("com.mysql.cj.jdbc.Driver");
        System.out.println("Connected!");
        return DriverManager.getConnection(URL, USER, PASSWORD);
    }
}

