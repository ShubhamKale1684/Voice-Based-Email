package com.example.demo.Controller;


import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.demo.EmailService.MailService;
import com.example.demo.Entity.EmailEntity;

import org.springframework.ui.Model;

@Controller
public class MailController {

	@Autowired
	MailService email;
	
	@GetMapping("/")
	public String Home() {
		return "home";
	}
	@GetMapping("/form")
	public String Form() {
		return "form";
	}
	@PostMapping("/send")
	public String SubmitForm(@RequestParam("name") String name, @RequestParam("to") String to, @RequestParam("subject") String subject, @RequestParam("body") String body,Model model) {
		System.out.println(to+" "+subject+" "+body);
		String Message="";
		MailService email = new MailService();
		int code = email.sendEmail(to, subject, body);
		String status = (code==201?"SENT":"FAILED");
		EmailEntity emailEntity = new EmailEntity(name, to, subject, body);
		email.saveEmail(emailEntity, status);
		if(code>=200&&code<300) {
			Message = "Email Sent successfully";
		}else {
			Message = "Failed To Sent Email";
		}
		model.addAttribute("speechMessage", Message);
		System.out.println(code+" "+Message);
		return "home";
	}
	
	@GetMapping("/emails")
	public List<EmailEntity> EmailLogs(Model model) {
		List<EmailEntity> list = email.fetchAll();
		System.out.println(list);
		return list;
	}
	@GetMapping("/email-logs")
	public String emailLogs() {
		return "email-logs";
	}
	
	@GetMapping("/read-email")
	public String readEmail() {
		return "read-email";
	}
}
