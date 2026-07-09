package com.example.demo.Controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.EmailService.MailService;
import com.example.demo.Entity.EmailEntity;

@RestController
@RequestMapping("/api/emails")
@CrossOrigin // allow frontend to call backend
public class EmailsController {
	
	@Autowired
	MailService emailService;
	
    @GetMapping("/logs")
    public List<EmailEntity> getEmailLogs() {
    	 List<EmailEntity> list = emailService.fetchAll();
    	    return list;
    }

    @GetMapping("/{id}")
    public EmailEntity getEmailById(@PathVariable int id) {
        return emailService.fetchById(id);
    }

    }
