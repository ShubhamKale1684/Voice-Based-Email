package com.example.demo.EmailService;


import com.example.demo.Entity.EmailEntity;
import okhttp3.*;
import org.springframework.stereotype.Service;
import com.example.demo.JDBCConn.JDBC;


import java.io.IOException;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;


@Service
public class MailService {

	
    private static final String API_KEY = "my-api-key";
    private static final String BREVO_URL = "https://api.brevo.com/v3/smtp/email";

    private final OkHttpClient client = new OkHttpClient();

    public int sendEmail(String to, String subject, String body) {
    		int code = 0;
        String jsonPayload = """
                {
                  "sender": {
                    "name": "Shubham Kale",
                    "email": "shubhamkale1684@gmail.com"
                  },
                  "to": [
                    { "email": "%s" }
                  ],
                  "subject": "%s",
                  "textContent": "%s"
                }
                """.formatted(to,subject,body);

        Request request = new Request.Builder()
                .url(BREVO_URL)
                .post(RequestBody.create(
                        jsonPayload,
                        MediaType.parse("application/json")
                ))
                .addHeader("api-key", API_KEY)
                .addHeader("Content-Type", "application/json")
                .build();

        try (Response response = client.newCall(request).execute()) {

            if (!response.isSuccessful()) {
               code = response.code();
            }

            code = response.code();

        } catch (IOException e) {
            System.out.println("Something Went Wrong!");
        }
        return code;
    }
    
    public String saveEmail(EmailEntity email,String status) {
    	String message = "";
    	try {
    		java.sql.Connection conn = JDBC.getConnection();
    		PreparedStatement pst = conn.prepareStatement("insert into emails (recipient,subject,body,status,name) values(?,?,?,?,?)");
    		pst.setString(1, email.getReciepient());
    		pst.setString(2, email.getSubject());
    		pst.setString(3, email.getBody());
    		pst.setString(4, status);
    		pst.setString(5, email.getName());
    		boolean st = pst.execute();
    		if(st) {
    			message = "Email Saved!";
    		}else {
    			message = "Something Went Wrong!";
    		}
    	}catch(Exception e) {    
    		System.out.println(e.getMessage());
    	}
    	return message;
    }
    
    public List<EmailEntity> fetchAll() {
    	String sql = "SELECT id, name, subject, recipient, body, sent_at FROM emails ORDER BY sent_at DESC";
    List<EmailEntity> list = new ArrayList<>();
    try(java.sql.Connection conn = JDBC.getConnection()){
    	 PreparedStatement ps = conn.prepareStatement(sql);
     ResultSet rs = ps.executeQuery();
     while (rs.next()) {
         EmailEntity log = new EmailEntity();
         log.setId(rs.getDouble("id"));
         log.setReciepient(rs.getString("recipient"));
         log.setSubject(rs.getString("subject"));
         log.setBody(rs.getString("body"));
         log.setSentAt(rs.getTimestamp("sent_at").toLocalDateTime());
         log.setName(rs.getString("name"));
         list.add(log);
     }
    }catch (Exception e) {
    	throw new RuntimeException(e);
	}
    return list;
    }
    
    public EmailEntity fetchById(int id) {
    	 String sql = "SELECT name, recipient, subject, body, sent_at, id FROM emails where id=?";
    	 EmailEntity list=null;
    		try(java.sql.Connection conn = JDBC.getConnection()) {
    			 PreparedStatement ps = conn.prepareStatement(sql);
    			 ps.setInt(1, id);
    		     ResultSet rs = ps.executeQuery();
    		     while (rs.next()) {
    		    	 list = new EmailEntity(rs.getString("name"), rs.getString("recipient"), rs.getString("subject"), rs.getString("body"), rs.getTimestamp("sent_at").toLocalDateTime(), rs.getDouble("id"));
    		        
    		        }
    		     }catch(Exception e) {
    	    			System.out.println(e.getMessage());
    		   }
    		return list;
    		}
    }

